import type { AdminData } from "./records.ts";
import {
  countBilledMinor,
  countOrderBottles,
  placedOrdersThrough,
} from "./admin-monthly-totals.ts";

export function buildAdminCompanies(data: AdminData) {
  const { asOf, monthStart, previousMonth } = data;
  const currentMonth = monthStart.slice(0, 7);
  const products = new Map(data.products.map((product) => [product.id, product]));
  const monthOrders = placedOrdersThrough(data.orders, asOf.day).filter(
    (order) => order.placedOn >= monthStart,
  );

  const companies = data.companies
    .map(({ id, name, city, primaryContact, archived }) => {
      const offices = data.locations.filter((location) => location.companyId === id);
      const bills = data.bills.filter((bill) => bill.companyId === id);
      const previousBill = bills.find((bill) => bill.month === previousMonth);
      const bottles = monthOrders
        .filter((order) => order.companyId === id)
        .reduce((sum, order) => sum + countOrderBottles(order, products), 0);
      const billedMinor = bills
        .filter((bill) => bill.month === currentMonth)
        .reduce((sum, bill) => sum + countBilledMinor(bill, asOf.day), 0);

      return {
        id,
        name,
        city,
        primaryContact,
        archived,
        offices: offices.map((office) => office.name),
        bottles,
        billedMinor,
        settlement: previousBill?.settled ?? null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    asOf: asOf.day,
    monthStart,
    previousMonth,
    companies,
    bottles: companies.reduce((sum, company) => sum + company.bottles, 0),
    billedMinor: companies.reduce((sum, company) => sum + company.billedMinor, 0),
    unsettled: companies.filter((company) => company.settlement === false).length,
  };
}

export type AdminCompaniesReport = ReturnType<typeof buildAdminCompanies>;
