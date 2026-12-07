import type { AdminData } from "./records.ts";
import { buildAdminDashboard, deliveryLabels } from "./admin-dashboard-report.ts";
import { getBillAmounts } from "./admin-monthly-totals.ts";

export function buildAdminCompanyProfile(data: AdminData, companyId: string) {
  const company = data.companies.find(({ id }) => id === companyId);
  if (!company) return null;

  const dashboard = buildAdminDashboard(data, companyId);
  const locations = data.locations.filter((location) => location.companyId === companyId);
  const locationsById = new Map(locations.map((location) => [location.id, location.name]));
  const orders = data.orders.filter(
    (order) => order.companyId === companyId && order.placedOn && order.placedOn <= data.asOf.day,
  );
  const ordersById = new Map(orders.map((order) => [order.id, order]));
  const deliveries = data.deliveries
    .flatMap((delivery) => {
      const order = ordersById.get(delivery.orderId);
      const event = delivery.events.at(-1);
      if (!order || !event) return [];

      const partial =
        event.status === "delivered" &&
        delivery.lines.some((line) => line.accepted < line.dispatched);
      return [
        {
          id: delivery.id,
          orderId: order.id,
          location: locationsById.get(order.locationId) ?? "",
          day: delivery.day,
          windowStart: delivery.windowStart,
          windowEnd: delivery.windowEnd,
          status: partial ? ("partial" as const) : event.status,
          label: partial ? "Partially delivered" : deliveryLabels[event.status],
        },
      ];
    })
    .sort((a, b) => b.day.localeCompare(a.day) || b.windowStart.localeCompare(a.windowStart))
    .slice(0, 8);

  const previousBill = data.bills.find(
    (bill) => bill.companyId === companyId && bill.month === data.previousMonth,
  );

  return {
    company,
    locations,
    asOf: data.asOf.day,
    monthStart: data.monthStart,
    previousMonth: data.previousMonth,
    bottlesOrdered: dashboard.bottlesOrdered,
    billed: dashboard.billedMinor,
    paid: dashboard.paidMinor,
    balance: dashboard.billedMinor - dashboard.paidMinor,
    previousBill: previousBill
      ? {
          id: previousBill.id,
          settled: previousBill.settled,
          dueOn: previousBill.dueOn,
          ...getBillAmounts(data, previousBill),
        }
      : null,
    orders: dashboard.latestOrders,
    deliveries,
  };
}

export type AdminCompanyProfileReport = NonNullable<ReturnType<typeof buildAdminCompanyProfile>>;
