import { adminPaymentMethods, type AdminData } from "./records.ts";
import type { AdminCommand } from "./admin-command.ts";
import { deliveryStatus, inTransit, lineProgress, stockBalances } from "./admin-operations.ts";
import { getBillAmounts } from "./admin-monthly-totals.ts";

export class AdminActionError extends Error {}

function requireValue<T>(value: T | undefined, message: string): T {
  if (value === undefined) throw new AdminActionError(message);
  return value;
}

function requireCondition(condition: boolean, message: string) {
  if (!condition) throw new AdminActionError(message);
}

export function applyAdminCommand(
  data: AdminData,
  command: AdminCommand,
  key: string,
  actor: string,
) {
  const clock = data.asOf;
  const company = (id: string) =>
    requireValue(
      data.companies.find((item) => item.id === id),
      "Company not found.",
    );
  const office = (id: string) =>
    requireValue(
      data.locations.find((item) => item.id === id),
      "Delivery location not found.",
    );
  const order = (id: string) =>
    requireValue(
      data.orders.find((item) => item.id === id),
      "Order not found.",
    );
  const stop = (id: string) =>
    requireValue(
      data.deliveries.find((item) => item.id === id),
      "Delivery not found.",
    );
  const bill = (id: string) =>
    requireValue(
      data.bills.find((item) => item.id === id),
      "Bill not found.",
    );
  let record = "id" in command ? (command.id ?? "") : "";
  let note = "reason" in command ? command.reason : "";
  const itemId = (prefix: string) => `${prefix}-${key}`;

  switch (command.type) {
    case "company": {
      const { type: _type, id, ...fields } = command;
      record = id ?? itemId("company");
      if (id) {
        const customer = company(id);
        const primary = data.contacts.find(
          (item) =>
            item.companyId === id &&
            item.role === "Operations" &&
            item.email === customer.primaryContactEmail,
        );
        if (primary)
          Object.assign(primary, {
            name: fields.primaryContact,
            email: fields.primaryContactEmail,
            phone: fields.phone,
          });
        const billing = data.contacts.find(
          (item) =>
            item.companyId === id &&
            item.role === "Billing" &&
            item.name === customer.billingContact,
        );
        if (billing) billing.name = fields.billingContact;
        Object.assign(customer, fields);
      } else {
        data.companies.push({ id: record, ...fields, archived: false });
        data.contacts.push({
          id: itemId("contact"),
          companyId: record,
          name: fields.primaryContact,
          role: "Operations",
          email: fields.primaryContactEmail,
          phone: fields.phone,
          archived: false,
        });
      }
      break;
    }
    case "contact": {
      const { type: _type, id, makeDefault, ...fields } = command;
      const customer = company(fields.companyId);
      requireCondition(!customer.archived, "Restore this company before changing contacts.");
      record = id ?? itemId("contact");
      if (id) {
        const contact = requireValue(
          data.contacts.find((item) => item.id === id),
          "Contact not found.",
        );
        requireCondition(
          contact.companyId === customer.id && !contact.archived,
          "Choose an active contact for this company.",
        );
        const wasDefault =
          contact.role === "Operations"
            ? customer.primaryContactEmail === contact.email
            : customer.billingContact === contact.name;
        Object.assign(contact, fields);
        if (makeDefault || wasDefault) {
          if (fields.role === "Billing") customer.billingContact = fields.name;
          else
            Object.assign(customer, {
              primaryContact: fields.name,
              primaryContactEmail: fields.email,
              phone: fields.phone,
            });
        }
      } else {
        data.contacts.push({ id: record, ...fields, archived: false });
        if (makeDefault && fields.role === "Billing") customer.billingContact = fields.name;
        if (makeDefault && fields.role === "Operations") {
          Object.assign(customer, {
            primaryContact: fields.name,
            primaryContactEmail: fields.email,
            phone: fields.phone,
          });
        }
      }
      break;
    }
    case "archive-contact": {
      const contact = requireValue(
        data.contacts.find((item) => item.id === command.id),
        "Contact not found.",
      );
      const customer = company(contact.companyId);
      const isDefault =
        contact.role === "Operations"
          ? customer.primaryContactEmail === contact.email
          : customer.billingContact === contact.name;
      requireCondition(
        !command.archived || !isDefault,
        "Set another default contact for this role before archiving.",
      );
      contact.archived = command.archived;
      break;
    }
    case "archive-company":
      company(command.id).archived = command.archived;
      break;
    case "location": {
      const { type: _type, id, ...fields } = command;
      requireCondition(
        !company(fields.companyId).archived,
        "Restore this company before changing its offices.",
      );
      record = id ?? itemId("office");
      if (id) {
        const location = office(id);
        requireCondition(
          location.companyId === fields.companyId,
          "This location belongs to another company.",
        );
        Object.assign(location, fields);
      } else {
        data.locations.push({ id: record, ...fields, archived: false });
      }
      break;
    }
    case "archive-location":
      office(command.id).archived = command.archived;
      break;
    case "order": {
      const customer = company(command.companyId);
      const location = office(command.locationId);
      requireCondition(
        !customer.archived && !location.archived && location.companyId === customer.id,
        "Choose an active office for this company.",
      );
      requireCondition(
        command.placedOn <= clock.day && command.requestedOn >= command.placedOn,
        "Check the placement and requested delivery dates.",
      );
      requireCondition(
        new Set(command.lines.map((line) => line.productId)).size === command.lines.length,
        "Use one line per product.",
      );
      const existing = command.id ? order(command.id) : undefined;
      requireCondition(!existing?.placedOn, "This order is already confirmed.");
      record = existing?.id ?? itemId("DP");
      const stock = stockBalances(data);
      const lines = command.lines.map((line, index) => {
        const product = requireValue(
          stock.find((item) => item.id === line.productId),
          "Product not found.",
        );
        if (command.confirm)
          requireCondition(
            product.available >= line.quantity,
            `Insufficient stock for ${product.name}. Available: ${product.available} ${product.unit}.`,
          );
        return {
          ...line,
          id: `${record}-${index + 1}`,
          productName: product.name,
          unit: product.unit,
          bottlesPerUnit: product.bottlesPerUnit,
        };
      });
      const next = {
        id: record,
        companyId: customer.id,
        locationId: location.id,
        address: location.address,
        placedOn: command.confirm ? command.placedOn : null,
        placementDay: command.placedOn,
        requestedOn: command.requestedOn,
        lines,
        ...(command.confirm ? { confirmedAt: `${clock.day} ${clock.time}` } : {}),
      };
      if (existing) Object.assign(existing, next);
      else data.orders.push(next);
      note = command.confirm ? "Confirmed and reserved stock" : "Draft saved";
      break;
    }
    case "close-order": {
      const target = order(command.id);
      requireCondition(!!target.placedOn, "Confirm the order before closing a remainder.");
      const progress = target.lines.map((line) => ({ line, ...lineProgress(data, line) }));
      requireCondition(
        progress.some((line) => line.open > 0),
        "There is no open remainder.",
      );
      requireCondition(
        progress.every((line) => !line.planned && !line.transit),
        "Cancel scheduled stops and reconcile dispatched stock first.",
      );
      for (const entry of progress) entry.line.cancelled = (entry.line.cancelled ?? 0) + entry.open;
      target.closeReason = command.reason;
      break;
    }
    case "schedule": {
      requireCondition(data.drivers.includes(command.assignee), "Choose an active driver.");
      const target = order(command.orderId);
      requireCondition(!!target.placedOn, "Confirm the order first.");
      requireCondition(
        command.day >= clock.day && command.start < command.end,
        "Choose a valid delivery window.",
      );
      requireCondition(!target.closeReason, "This order is closed.");
      const requested = command.lines.filter((line) => line.quantity > 0);
      requireCondition(
        requested.length > 0 && new Set(requested.map((line) => line.id)).size === requested.length,
        "Enter quantities for the stop.",
      );
      const lines = requested.map((entry) => {
        const line = requireValue(
          target.lines.find((item) => item.id === entry.id),
          "Invalid order line.",
        );
        requireCondition(
          entry.quantity <= lineProgress(data, line).unassigned,
          "The planned quantity exceeds the unassigned order quantity.",
        );
        return {
          orderLineId: line.id,
          planned: entry.quantity,
          dispatched: 0,
          accepted: 0,
          returned: 0,
        };
      });
      record = itemId("DEL");
      data.deliveries.push({
        id: record,
        orderId: target.id,
        day: command.day,
        windowStart: command.start,
        windowEnd: command.end,
        assignee: command.assignee,
        lines,
        events: [{ ...clock, status: "scheduled", actor, kind: command.type }],
      });
      break;
    }
    case "reschedule":
    case "dispatch":
    case "cancel-stop":
    case "fail-stop":
    case "complete":
    case "reconcile": {
      const target = stop(command.id);
      const state = deliveryStatus(target);
      let next = state;
      const stockReturns: { orderLineId: string; quantity: number }[] = [];
      if (command.type === "reschedule") {
        requireCondition(data.drivers.includes(command.assignee), "Choose an active driver.");
        requireCondition(
          state === "scheduled" && command.day >= clock.day && command.start < command.end,
          "Only scheduled stops can move to a valid new window.",
        );
        Object.assign(target, {
          day: command.day,
          windowStart: command.start,
          windowEnd: command.end,
          assignee: command.assignee,
        });
      } else if (command.type === "dispatch") {
        requireCondition(
          state === "scheduled" && target.day <= clock.day,
          "Dispatch a scheduled stop on its delivery date or later.",
        );
        const source = order(target.orderId);
        const balances = stockBalances(data);
        for (const entry of target.lines) {
          const line = requireValue(
            source.lines.find((item) => item.id === entry.orderLineId),
            "Invalid order line.",
          );
          const stock = requireValue(
            balances.find((item) => item.id === line.productId),
            "Product not found.",
          );
          const qty = entry.planned ?? 0;
          requireCondition(
            qty > 0 && stock.onHand >= qty,
            `Insufficient warehouse stock for ${stock.name}.`,
          );
          entry.dispatched = qty;
        }
        next = "out-for-delivery";
      } else if (command.type === "cancel-stop") {
        requireCondition(state === "scheduled", "Only scheduled stops can be cancelled.");
        next = "cancelled";
      } else if (command.type === "fail-stop") {
        requireCondition(
          state === "out-for-delivery",
          "Dispatch the stop before reporting failure.",
        );
        next = "failed";
      } else {
        requireCondition(
          command.type === "complete"
            ? state === "out-for-delivery"
            : state === "failed" || state === "delivered",
          "This stop is no longer eligible for that update.",
        );
        requireCondition(
          command.lines.length === target.lines.length &&
            new Set(command.lines.map((line) => line.id)).size === target.lines.length,
          "Provide an outcome for every line.",
        );
        let changed = false;
        for (const outcome of command.lines) {
          const line = requireValue(
            target.lines.find((item) => item.orderLineId === outcome.id),
            "Invalid delivery line.",
          );
          if ("accepted" in outcome) {
            requireCondition(
              outcome.accepted <= inTransit(line),
              "Accepted units exceed the dispatched quantity.",
            );
            line.accepted = outcome.accepted;
            changed ||= outcome.accepted > 0;
          } else {
            requireCondition(
              outcome.returned + outcome.damaged <= inTransit(line),
              "Reconciled units exceed the unresolved quantity.",
            );
            line.returned += outcome.returned;
            if (outcome.returned)
              stockReturns.push({ orderLineId: line.orderLineId, quantity: outcome.returned });
            line.damaged = (line.damaged ?? 0) + outcome.damaged;
            changed ||= outcome.returned + outcome.damaged > 0;
          }
        }
        requireCondition(
          changed,
          command.type === "complete"
            ? "Enter accepted units or mark the stop failed."
            : "Enter returned or damaged units.",
        );
        if (command.type === "complete") next = "delivered";
      }
      target.events.push({
        ...clock,
        status: next,
        actor,
        reason: note,
        kind: command.type,
        stockReturns,
      });
      break;
    }
    case "stock": {
      const stock = requireValue(
        stockBalances(data).find((item) => item.id === command.productId),
        "Product not found.",
      );
      const quantity =
        command.kind === "count"
          ? command.quantity - stock.onHand
          : command.kind === "damage"
            ? -command.quantity
            : command.quantity;
      if (command.kind === "empty-jar")
        requireCondition(
          command.productId === "20l-jar",
          "Empty container tracking is available for 20L jars.",
        );
      requireCondition(
        quantity !== 0 && (command.kind === "empty-jar" || stock.onHand + quantity >= 0),
        "Enter a quantity that changes stock without making on hand negative.",
      );
      record = itemId("STK");
      data.adjustments.push({
        id: record,
        productId: command.productId,
        quantity,
        kind: command.kind,
        ...clock,
        actor,
        reason: command.reason,
        reference: command.reference,
      });
      break;
    }
    case "settlement": {
      const target = bill(command.id);
      requireCondition(
        !command.companyId || command.companyId === target.companyId,
        "Choose a bill for this company.",
      );
      requireCondition(
        target.month === data.previousMonth,
        "Only last month’s bill can be flagged settled.",
      );
      note = `${target.settled ? "Settled" : "Not settled"} → ${command.settled ? "Settled" : "Not settled"}${command.note ? ` · ${command.note}` : ""}`;
      target.settled = command.settled;
      break;
    }
    case "payment": {
      const target = bill(command.id);
      requireCondition(
        command.day <= clock.day && command.day >= `${target.month}-01`,
        "Choose a payment date within or after the billing month, through today.",
      );
      requireCondition(
        adminPaymentMethods.some((method) => method === command.method),
        "Choose a listed payment method.",
      );
      requireCondition(
        !data.payments.some(
          (entry) =>
            entry.billId === target.id &&
            entry.reference.toLowerCase() === command.reference.toLowerCase(),
        ),
        "That payment reference is already recorded for this bill.",
      );
      requireCondition(
        command.amount <= getBillAmounts(data, target).balance,
        "The payment exceeds the outstanding balance.",
      );
      data.payments.push({
        id: itemId("PAY"),
        billId: target.id,
        amountMinor: command.amount,
        day: command.day,
        method: command.method as (typeof adminPaymentMethods)[number],
        reference: command.reference,
        actor,
      });
      note = command.reference;
      break;
    }
  }

  data.audit.push({ id: key, record, action: command.type, actor, ...clock, note });
  return record;
}
