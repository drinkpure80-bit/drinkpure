import type { AdminData, DeliveryStatus } from "./records.ts";
import {
  deliveryException,
  orderAttention,
  orderState,
  stockBalances,
} from "./admin-operations.ts";
import { getBillAmounts, countOrderBottles, placedOrdersThrough } from "./admin-monthly-totals.ts";

export const deliveryLabels: Record<DeliveryStatus, string> = {
  scheduled: "Scheduled",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  failed: "Failed",
  cancelled: "Cancelled",
};

function offsetDay(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function buildAdminDashboard(data: AdminData, companyId?: string) {
  const { asOf, monthStart, previousMonth } = data;
  const currentMonth = monthStart.slice(0, 7);
  const selectedCompany = data.companies.find((company) => company.id === companyId);
  const companyNames = new Map(data.companies.map((company) => [company.id, company.name]));
  const locationNames = new Map(data.locations.map((location) => [location.id, location.name]));
  const productsById = new Map(data.products.map((product) => [product.id, product]));
  const orders = data.orders.filter(
    (order) => !selectedCompany || order.companyId === selectedCompany.id,
  );
  const ordersById = new Map(orders.map((order) => [order.id, order]));
  const orderLinesById = new Map(
    orders.flatMap((order) => order.lines.map((line) => [line.id, line] as const)),
  );
  const placedOrders = placedOrdersThrough(orders, asOf.day);
  const monthOrders = placedOrders.filter((order) => order.placedOn >= monthStart);
  const acceptedLines = data.acceptedLines.filter(
    (line) => line.day <= asOf.day && ordersById.has(line.orderId),
  );
  const scopedDeliveries = data.deliveries.flatMap((delivery) => {
    const order = ordersById.get(delivery.orderId);
    const lastEvent = delivery.events.at(-1);
    if (!order || !lastEvent) return [];

    const exception = deliveryException(delivery, asOf);

    return [
      {
        id: delivery.id,
        orderId: order.id,
        company: companyNames.get(order.companyId) ?? "",
        location: locationNames.get(order.locationId) ?? "",
        day: delivery.day,
        windowStart: delivery.windowStart,
        windowEnd: delivery.windowEnd,
        status: lastEvent.status,
        label: deliveryLabels[lastEvent.status],
        exception,
        updateDay: lastEvent.day,
        updateTime: lastEvent.time,
      },
    ];
  });
  const today = scopedDeliveries.filter((delivery) => delivery.day === asOf.day);
  const deliveriesByStatus = Object.entries(deliveryLabels).map(([status, label]) => ({
    status,
    label,
    count: today.filter((delivery) => delivery.status === status).length,
  }));
  const exceptions = scopedDeliveries
    .filter((delivery) => delivery.exception)
    .sort((a, b) => b.day.localeCompare(a.day) || a.windowStart.localeCompare(b.windowStart));

  const bottlesOrdered = monthOrders.reduce(
    (sum, order) => sum + countOrderBottles(order, productsById),
    0,
  );

  const volumeTrend = Array.from({ length: 6 }, (_, index) => {
    const end = offsetDay(asOf.day, (index - 5) * 7);
    const start = offsetDay(end, -6);
    const ordered = placedOrders
      .filter((order) => order.placedOn >= start && order.placedOn <= end)
      .reduce((sum, order) => sum + countOrderBottles(order, productsById), 0);
    const delivered = acceptedLines
      .filter((line) => line.day >= start && line.day <= end)
      .reduce((sum, line) => {
        const orderLine = orderLinesById.get(line.orderLineId);
        return (
          sum +
          line.quantity *
            (orderLine
              ? (orderLine.bottlesPerUnit ??
                productsById.get(orderLine.productId)?.bottlesPerUnit ??
                0)
              : 0)
        );
      }, 0);
    return { start, end, ordered, delivered };
  });

  const billTotals = data.bills
    .filter((bill) => !selectedCompany || bill.companyId === selectedCompany.id)
    .map((bill) => ({ ...bill, ...getBillAmounts(data, bill) }));
  const currentBills = billTotals.filter((bill) => bill.month === currentMonth);
  const priorBills = billTotals.filter((bill) => bill.month === previousMonth);
  const billedMinor = currentBills.reduce((sum, bill) => sum + bill.billed, 0);
  const paidMinor = currentBills.reduce((sum, bill) => sum + bill.paid, 0);
  const outstandingMinor = billTotals
    .filter((bill) => bill.issuedOn)
    .reduce((sum, bill) => sum + bill.balance, 0);
  const overdueMinor = billTotals
    .filter((bill) => bill.dueOn && bill.dueOn < asOf.day)
    .reduce((sum, bill) => sum + bill.balance, 0);

  const stock = stockBalances(data);
  const lowStock = stock.filter((product) => product.available <= product.reorderPoint);
  const topProducts = stock
    .map((product) => {
      const productOrders = monthOrders.filter((order) =>
        order.lines.some((line) => line.productId === product.id),
      );
      return { ...product, orders: productOrders.length };
    })
    .filter((product) => product.orders > 0)
    .sort((a, b) => b.orders - a.orders || a.name.localeCompare(b.name));

  const latestOrders = [...placedOrders]
    .sort(
      (a, b) =>
        b.placedOn.localeCompare(a.placedOn) ||
        b.id.localeCompare(a.id, undefined, { numeric: true }),
    )
    .slice(0, 8)
    .map((order) => {
      const stops = scopedDeliveries.filter((delivery) => delivery.orderId === order.id);
      const accepted = acceptedLines.filter((line) => line.orderId === order.id);
      const deliveredInFull = order.lines.every(
        (line) =>
          accepted
            .filter((item) => item.orderLineId === line.id)
            .reduce((sum, item) => sum + item.quantity, 0) >= line.quantity,
      );
      const state = orderState(data, order);
      const status =
        state === "cancelled" || state === "partial"
          ? state
          : deliveredInFull
            ? "delivered"
            : accepted.length > 0
              ? "partial"
              : stops.some((stop) => stop.status === "out-for-delivery")
                ? "out-for-delivery"
                : stops.some((stop) => stop.status === "scheduled")
                  ? "scheduled"
                  : stops.some((stop) => stop.status === "failed")
                    ? "failed"
                    : "confirmed";
      return {
        id: order.id,
        company: companyNames.get(order.companyId) ?? "",
        placedOn: order.placedOn,
        location: locationNames.get(order.locationId) ?? "",
        requestedOn: order.requestedOn,
        lines: order.lines.map((line) => ({
          id: line.id,
          name: line.productName ?? productsById.get(line.productId)?.name ?? "",
          unit: line.unit ?? productsById.get(line.productId)?.unit ?? "",
          quantity: line.quantity,
        })),
        status,
        label:
          status === "partial"
            ? state === "partial"
              ? "Closed with partial fulfilment"
              : "Partially delivered"
            : status === "confirmed"
              ? "Confirmed"
              : deliveryLabels[status],
      };
    });

  const ordersNeedingAttention = orders
    .flatMap((order) => {
      const reason = orderAttention(data, order);
      if (!reason) return [];
      return [];
      const stops = scopedDeliveries.filter((delivery) => delivery.orderId === order.id);
      const exception = stops.find((delivery) => delivery.exception);
      if (stops.some((stop) => stop.status === "out-for-delivery") && !exception) return [];
      return [
        {
          id: order.id,
          company: companyNames.get(order.companyId) ?? "",
          requestedOn: order.requestedOn,
          reason,
        },
      ];
    })
    .sort((a, b) => a.requestedOn.localeCompare(b.requestedOn));

  const billsById = new Map(billTotals.map((bill) => [bill.id, bill]));
  const deliveriesById = new Map(scopedDeliveries.map((delivery) => [delivery.id, delivery]));
  const activity = [
    ...scopedDeliveries
      .filter((delivery) => delivery.status !== "scheduled")
      .map((delivery) => ({
        id: delivery.id,
        deliveryId: delivery.id,
        billId: "",
        productId: "",
        subject: delivery.company,
        label: delivery.label,
        day: delivery.updateDay,
        time: delivery.updateTime,
      })),
    ...data.payments.flatMap((payment) => {
      const bill = billsById.get(payment.billId);
      return bill && payment.day <= asOf.day
        ? [
            {
              id: payment.id,
              billId: bill.id,
              deliveryId: "",
              productId: "",
              subject: companyNames.get(bill.companyId) ?? "",
              label: "Payment recorded",
              day: payment.day,
              time: "",
            },
          ]
        : [];
    }),
    ...billTotals.flatMap((bill) =>
      bill.issuedOn && bill.issuedOn <= asOf.day
        ? [
            {
              id: bill.id,
              billId: bill.id,
              deliveryId: "",
              productId: "",
              subject: companyNames.get(bill.companyId) ?? "",
              label: "Monthly bill issued",
              day: bill.issuedOn,
              time: "",
            },
          ]
        : [],
    ),
    ...data.stockMovements.flatMap((item) => {
      const delivery = deliveriesById.get(item.deliveryId);
      return delivery && item.quantity > 0
        ? [
            {
              id: `return-${item.deliveryId}-${item.productId}`,
              deliveryId: item.deliveryId,
              billId: "",
              productId: "",
              subject: productsById.get(item.productId)?.name ?? "",
              label: "Returned to stock",
              day: item.day,
              time: delivery.updateTime,
            },
          ]
        : [];
    }),
    ...data.adjustments.map((item) => ({
      id: item.id,
      deliveryId: "",
      billId: "",
      productId: item.productId,
      subject: productsById.get(item.productId)?.name ?? "",
      label: "Warehouse stock adjusted",
      day: item.day,
      time: item.time,
    })),
  ]
    .sort((a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`))
    .slice(0, 5);

  return {
    asOf,
    companies: data.companies,
    selectedCompanyId: selectedCompany?.id,
    bottlesOrdered,
    volumeTrend,
    topProducts,
    latestOrders,
    billedMinor,
    paidMinor,
    outstandingMinor,
    overdueMinor,
    previousMonth,
    priorSettled: priorBills.filter((bill) => bill.settled).length,
    priorUnsettled: priorBills.filter((bill) => !bill.settled).length,
    today,
    deliveriesByStatus,
    exceptions,
    lowStock,
    ordersNeedingAttention,
    activity,
  };
}

export type AdminDashboardReport = ReturnType<typeof buildAdminDashboard>;
