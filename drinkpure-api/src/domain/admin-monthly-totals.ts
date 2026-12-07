import type { AdminData, Order } from "./records.ts";

type ProductsById = ReadonlyMap<AdminData["products"][number]["id"], AdminData["products"][number]>;

export function placedOrdersThrough(orders: Order[], day: string) {
  return orders.flatMap((order) =>
    order.placedOn && order.placedOn <= day ? [{ ...order, placedOn: order.placedOn }] : [],
  );
}

export function countOrderBottles(order: Order, productsById: ProductsById) {
  return order.lines.reduce(
    (quantity, line) =>
      quantity +
      line.quantity *
        (line.bottlesPerUnit ?? productsById.get(line.productId)?.bottlesPerUnit ?? 0),
    0,
  );
}

export function countBilledMinor(bill: AdminData["bills"][number], day: string) {
  return bill.lines.reduce((sum, line) => sum + (line.day <= day ? line.amountMinor : 0), 0);
}

export function getBillAmounts(data: AdminData, bill: AdminData["bills"][number]) {
  const billed = countBilledMinor(bill, data.asOf.day);
  const paid = data.payments
    .filter((payment) => payment.billId === bill.id && payment.day <= data.asOf.day)
    .reduce((sum, payment) => sum + payment.amountMinor, 0);

  return { billed, paid, balance: billed - paid };
}
