import {
  businessClock,
  type AdminData,
  type Delivery,
  type OrderLine,
  type StockMovement,
} from "./records.ts";

export function deliveryStatus(delivery: Delivery) {
  return delivery.events.at(-1)?.status ?? "scheduled";
}

export function inTransit(line: Delivery["lines"][number]) {
  return line.dispatched - line.accepted - line.returned - (line.damaged ?? 0);
}

export function deliveryException(stop: Delivery, clock: AdminData["asOf"]) {
  const state = deliveryStatus(stop);
  if (state === "failed") return "Failed stop";
  if (state === "delivered" && stop.lines.some((line) => inTransit(line) > 0))
    return "Partial delivery";
  if (
    (state === "scheduled" || state === "out-for-delivery") &&
    `${stop.day} ${stop.windowEnd}` < `${clock.day} ${clock.time}`
  ) {
    return "Past delivery window";
  }
  return null;
}

export function orderAttention(data: AdminData, order: AdminData["orders"][number]) {
  if (!order.placedOn || !order.lines.some((line) => lineProgress(data, line).open > 0))
    return null;
  const stops = data.deliveries.filter((stop) => stop.orderId === order.id);
  const issue = stops.map((stop) => deliveryException(stop, data.asOf)).find(Boolean);
  if (issue) return issue;
  return stops.some((stop) => deliveryStatus(stop) === "out-for-delivery")
    ? null
    : "Awaiting dispatch";
}

export function lineProgress(data: AdminData, line: OrderLine) {
  let accepted = 0;
  let transit = 0;
  let planned = 0;
  for (const stop of data.deliveries) {
    const shipment = stop.lines.find((entry) => entry.orderLineId === line.id);
    if (!shipment) continue;
    accepted += shipment.accepted;
    transit += inTransit(shipment);
    if (deliveryStatus(stop) === "scheduled") planned += shipment.planned ?? 0;
  }
  const open = line.quantity - (line.cancelled ?? 0) - accepted;
  return { accepted, transit, planned, open, unassigned: open - transit - planned };
}

export const orderLabels = {
  draft: "Draft",
  confirmed: "Confirmed",
  fulfilling: "In fulfilment",
  completed: "Completed",
  partial: "Closed with partial fulfilment",
  cancelled: "Cancelled",
};

export function orderState(
  data: AdminData,
  order: AdminData["orders"][number],
): keyof typeof orderLabels {
  if (!order.placedOn) return "draft";
  const progress = order.lines.map((line) => lineProgress(data, line));
  if (progress.every((line) => line.open === 0)) {
    if (order.lines.some((line) => line.cancelled)) {
      return progress.some((line) => line.accepted) ? "partial" : "cancelled";
    }
    return "completed";
  }
  return progress.some((line) => line.accepted || line.transit || line.planned)
    ? "fulfilling"
    : "confirmed";
}

export function stockBalances(data: AdminData) {
  return data.products.map((product) => {
    const onHand =
      (data.inventory.find((row) => row.productId === product.id)?.openingQuantity ?? 0) +
      data.stockMovements
        .filter((movement) => movement.productId === product.id)
        .reduce((sum, movement) => sum + movement.quantity, 0);
    const reserved = data.stockReservations
      .filter((row) => row.productId === product.id)
      .reduce((sum, row) => sum + row.quantity, 0);
    const transit = data.orders
      .flatMap((order) => order.lines)
      .filter((line) => line.productId === product.id)
      .reduce((sum, line) => sum + lineProgress(data, line).transit, 0);
    return { ...product, onHand, reserved, available: onHand - reserved, transit };
  });
}

export function refreshAdminRecords(data: AdminData, now: Date) {
  data.asOf = businessClock(now);
  data.monthStart = `${data.asOf.day.slice(0, 7)}-01`;
  const first = new Date(`${data.monthStart}T00:00:00Z`);
  const last = new Date(first.getTime() - 86_400_000).toISOString().slice(0, 10);
  data.previousMonth = last.slice(0, 7);

  const lines = new Map(
    data.orders.flatMap((order) => order.lines.map((line) => [line.id, line] as const)),
  );
  const orders = new Map(data.orders.map((order) => [order.id, order]));
  data.stockReservations = data.orders
    .filter((order) => order.placedOn)
    .flatMap((order) =>
      order.lines.flatMap((line) => {
        const { open, transit } = lineProgress(data, line);
        return open > transit
          ? [{ productId: line.productId, orderLineId: line.id, quantity: open - transit }]
          : [];
      }),
    );
  data.stockMovements = data.deliveries.flatMap((stop) =>
    stop.lines.flatMap((line) => {
      const productId = lines.get(line.orderLineId)?.productId;
      if (!productId || !line.dispatched) return [];
      const dispatch = stop.events.find((event) => event.status === "out-for-delivery");
      if (!dispatch) return [];
      const movement = (quantity: number, event: Delivery["events"][number]): StockMovement => ({
        productId,
        quantity,
        deliveryId: stop.id,
        day: event.day,
        time: event.time,
        actor: event.actor ?? "Demo admin",
        reason: event.reason ?? "",
      });
      const reconciled = stop.events.flatMap((event) =>
        (event.stockReturns ?? [])
          .filter((entry) => entry.orderLineId === line.orderLineId)
          .map((entry) => movement(entry.quantity, event)),
      );
      const seedReturn = line.returned - reconciled.reduce((sum, entry) => sum + entry.quantity, 0);
      const originalOutcome =
        stop.events.find((event) => event.status === "failed" || event.status === "delivered") ??
        dispatch;
      return [
        movement(-line.dispatched, dispatch),
        ...(seedReturn > 0 ? [movement(seedReturn, originalOutcome)] : []),
        ...reconciled,
      ];
    }),
  );
  data.stockMovements.push(
    ...data.adjustments
      .filter((entry) => entry.kind !== "empty-jar")
      .map(({ productId, quantity, id, day, time, actor, reason }) => ({
        productId,
        quantity,
        deliveryId: id,
        day,
        time,
        actor,
        reason,
      })),
  );

  data.acceptedLines = data.deliveries.flatMap((stop) =>
    stop.lines
      .filter((line) => line.accepted > 0)
      .map((line) => ({
        deliveryId: stop.id,
        orderId: stop.orderId,
        orderLineId: line.orderLineId,
        day:
          stop.events.find((event) => event.kind === "complete" || event.status === "delivered")
            ?.day ?? stop.day,
        quantity: line.accepted,
        amountMinor: line.accepted * (lines.get(line.orderLineId)?.unitPriceMinor ?? 0),
      })),
  );

  const oldBills = new Map(
    data.bills.map((bill) => [
      `${bill.companyId}:${bill.month}`,
      { ...bill, lines: [] as AdminData["acceptedLines"] },
    ]),
  );
  const billMap = new Map<string, AdminData["bills"][number]>();
  for (const line of data.acceptedLines) {
    const order = orders.get(line.orderId);
    if (!order) continue;
    const month = line.day.slice(0, 7);
    const key = `${order.companyId}:${month}`;
    let bill = billMap.get(key);
    if (!bill) {
      const existing = oldBills.get(key);
      const end = new Date(`${month}-01T00:00:00Z`);
      end.setUTCMonth(end.getUTCMonth() + 1);
      const issuedOn = new Date(end.getTime() - 86_400_000).toISOString().slice(0, 10);
      const pastMonth = month < data.monthStart.slice(0, 7);
      bill = existing ?? {
        id: `BILL-${month}-${order.companyId.replace(/^company-/, "")}`,
        month,
        companyId: order.companyId,
        settled: false,
        issuedOn: null,
        dueOn: null,
        billingAddress:
          data.companies.find((company) => company.id === order.companyId)?.billingAddress ?? "",
        lines: [],
      };
      if (pastMonth && !bill.issuedOn) {
        bill.issuedOn = issuedOn;
        bill.dueOn = new Date(end.getTime() + 6 * 86_400_000).toISOString().slice(0, 10);
      }
      billMap.set(key, bill);
    }
    bill.lines.push(line);
  }
  data.bills = [...billMap.values()];
  return data;
}
