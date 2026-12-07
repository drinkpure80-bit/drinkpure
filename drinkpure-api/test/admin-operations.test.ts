import { describe, expect, it } from "vitest";
import { createAdminDemoData } from "./fixtures.ts";
import { buildAdminCompanyProfile } from "../src/domain/admin-company-profile-report.ts";
import { getBillAmounts } from "../src/domain/admin-monthly-totals.ts";
import {
  lineProgress,
  orderState,
  refreshAdminRecords,
  stockBalances,
} from "../src/domain/admin-operations.ts";
import type { AdminCommand } from "../src/domain/admin-command.ts";
import { applyAdminCommand } from "../src/domain/admin-transactions.ts";

const now = new Date("2026-04-30T18:45:00Z");

function workspace() {
  const data = refreshAdminRecords(createAdminDemoData(now), now);
  let sequence = 0;
  const act = (command: AdminCommand) => {
    const id = applyAdminCommand(data, command, `test-${++sequence}`, "Demo admin");
    refreshAdminRecords(data, now);
    return id;
  };
  return { data, act };
}

describe("Connected admin operations", () => {
  it("reserves stock, bills a partial delivery once, reconciles returns, and retains placed volume", () => {
    const { data, act } = workspace();
    const customer = "company-16";
    const product = "1l-bottle" as const;
    const stock = () => stockBalances(data).find(({ id }) => id === product)!;
    const profile = () => buildAdminCompanyProfile(data, customer)!;
    const initial = stock();
    const bottles = profile().bottlesOrdered;
    const billed = profile().billed;

    const draft = {
      type: "order" as const,
      companyId: customer,
      locationId: "company-16-1",
      placedOn: data.asOf.day,
      requestedOn: data.asOf.day,
      confirm: false,
      lines: [{ productId: product, quantity: 10, unitPriceMinor: 28_800 }],
    };
    const orderId = act(draft);
    expect(stock().available).toBe(initial.available);
    expect(profile().bottlesOrdered).toBe(bottles);
    act({ ...draft, id: orderId, confirm: true });
    const order = data.orders.find(({ id }) => id === orderId)!;
    const line = order.lines[0]!;
    expect(stock().reserved).toBe(initial.reserved + 10);
    expect(profile().bottlesOrdered).toBe(bottles + 120);

    const stopId = act({
      type: "schedule",
      orderId,
      day: data.asOf.day,
      start: "10:00",
      end: "12:00",
      assignee: data.drivers[0]!,
      lines: [{ id: line.id, quantity: 10 }],
    });
    act({ type: "dispatch", id: stopId });
    expect(stock().onHand).toBe(initial.onHand - 10);
    expect(stock().transit).toBe(initial.transit + 10);
    act({ type: "complete", id: stopId, lines: [{ id: line.id, accepted: 8 }] });
    expect(() =>
      act({ type: "complete", id: stopId, lines: [{ id: line.id, accepted: 8 }] }),
    ).toThrow();
    expect(profile().bottlesOrdered).toBe(bottles + 120);
    expect(profile().billed).toBe(billed + 8 * 28_800);

    const bill = data.bills.find(
      (item) => item.companyId === customer && item.month === data.monthStart.slice(0, 7),
    )!;
    expect(bill.lines.filter((item) => item.deliveryId === stopId)).toHaveLength(1);
    expect(lineProgress(data, line)).toMatchObject({ accepted: 8, transit: 2, open: 2 });
    act({
      type: "reconcile",
      id: stopId,
      reason: "Returned to warehouse",
      lines: [{ id: line.id, returned: 2, damaged: 0 }],
    });
    expect(stock().onHand).toBe(initial.onHand - 8);
    act({ type: "close-order", id: orderId, reason: "Customer closed remainder" });
    expect(orderState(data, order)).toBe("partial");
    expect(stock().reserved).toBe(initial.reserved);
    expect(profile().bottlesOrdered).toBe(bottles + 120);
    expect(profile().billed).toBe(billed + 8 * 28_800);

    const before = getBillAmounts(data, bill).balance;
    const payment = {
      type: "payment" as const,
      id: bill.id,
      day: data.asOf.day,
      method: "UPI",
      reference: "TEST-REF",
      amount: 10_000,
    };
    act(payment);
    expect(getBillAmounts(data, bill).balance).toBe(before - 10_000);
    expect(() => act(payment)).toThrow(/already recorded/);
    expect(getBillAmounts(data, bill).balance).toBe(before - 10_000);
  });

  it("rejects overselling and keeps empty jars out of sellable balances", () => {
    const { data, act } = workspace();
    const jar = () => stockBalances(data).find(({ id }) => id === "20l-jar")!;
    const initial = jar();
    expect(() =>
      act({
        type: "order",
        companyId: "company-1",
        locationId: "company-1-1",
        placedOn: data.asOf.day,
        requestedOn: data.asOf.day,
        confirm: true,
        lines: [{ productId: "20l-jar", unitPriceMinor: 6_000, quantity: initial.available + 1 }],
      }),
    ).toThrow(/Insufficient stock/);
    act({
      type: "stock",
      productId: "20l-jar",
      kind: "empty-jar",
      quantity: 3,
      reason: "Empty containers received",
      reference: "",
    });
    expect(jar()).toEqual(initial);
  });

  it("preserves address snapshots and groups acceptance by the actual delivery month", () => {
    const { data, act } = workspace();
    const order = data.orders.find(
      ({ companyId, placedOn }) => companyId === "company-1" && placedOn,
    )!;
    const address = order.address;
    const office = data.locations.find(({ id }) => id === order.locationId)!;
    act({
      type: "location",
      id: office.id,
      companyId: order.companyId,
      name: office.name,
      contact: office.contact,
      address: "Updated office address",
      instructions: "",
    });
    expect(order.address).toBe(address);
    const previous = data.bills.find(
      (bill) => bill.companyId === "company-1" && bill.month === data.previousMonth,
    )!;
    const lastBalance = getBillAmounts(data, previous).balance;
    act({ type: "settlement", id: previous.id, settled: !previous.settled, note: "Verified" });
    expect(getBillAmounts(data, previous).balance).toBe(lastBalance);
    const future = new Date("2026-06-01T12:00:00Z");
    refreshAdminRecords(data, future);
    expect(data.bills.find((bill) => bill.id === previous.id)).toBeDefined();
    expect(buildAdminCompanyProfile(data, "company-1")?.billed).toBe(0);
  });
  it("bills by the actual acceptance month while preserving the placement month", () => {
    const { data } = workspace();
    const april = new Date("2026-04-30T12:00:00Z");
    const may = new Date("2026-05-01T12:00:00Z");
    refreshAdminRecords(data, april);
    const customer = "company-16";
    const priorBottles = buildAdminCompanyProfile(data, customer)!.bottlesOrdered;
    const orderId = applyAdminCommand(
      data,
      {
        type: "order",
        companyId: customer,
        locationId: "company-16-1",
        placedOn: data.asOf.day,
        requestedOn: "2026-05-01",
        confirm: true,
        lines: [{ productId: "1l-bottle", quantity: 3, unitPriceMinor: 28_800 }],
      },
      "cross-month",
      "Demo admin",
    );
    refreshAdminRecords(data, april);
    expect(buildAdminCompanyProfile(data, customer)?.bottlesOrdered).toBe(priorBottles + 36);
    expect(data.bills.some((bill) => bill.lines.some((line) => line.orderId === orderId))).toBe(
      false,
    );
    refreshAdminRecords(data, may);
    const orderedBefore = buildAdminCompanyProfile(data, customer)!.bottlesOrdered;
    const lineId = data.orders.find((order) => order.id === orderId)!.lines[0]!.id;
    const dispatchId = applyAdminCommand(
      data,
      {
        type: "schedule",
        orderId,
        day: data.asOf.day,
        start: "10:00",
        end: "12:00",
        assignee: data.drivers[0]!,
        lines: [{ id: lineId, quantity: 3 }],
      },
      "cross-month-scheduled",
      "Demo admin",
    );
    applyAdminCommand(
      data,
      { type: "dispatch", id: dispatchId },
      "cross-month-dispatched",
      "Demo admin",
    );
    applyAdminCommand(
      data,
      { type: "complete", id: dispatchId, lines: [{ id: lineId, accepted: 2 }] },
      "cross-month-accepted",
      "Demo admin",
    );
    refreshAdminRecords(data, may);
    const bill = data.bills.find((item) => item.lines.some((line) => line.orderId === orderId));
    expect(bill?.month).toBe("2026-05");
    expect(bill?.lines.find((line) => line.orderId === orderId)?.amountMinor).toBe(57_600);
    expect(buildAdminCompanyProfile(data, customer)?.bottlesOrdered).toBe(orderedBefore);
  });
});
