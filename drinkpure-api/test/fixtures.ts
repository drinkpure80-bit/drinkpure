import {
  businessClock,
  adminPaymentMethods,
  type ProductSlug,
  type DeliveryStatus,
  type Order,
  type Delivery,
  type CompanyContact,
  type StockAdjustment,
  type StockMovement,
  type AdminData,
} from "../src/domain/records.ts";
const companyRecords = [
  { name: "Asterline Technologies", contact: "Ananya Rao" },
  { name: "Juniper Workspace", contact: "Rohan Mehta" },
  { name: "Meridian BioLabs", contact: "Kavya Nair" },
  { name: "Northstar FinTech", contact: "Vikram Shah" },
  { name: "Studio Verve", contact: "Diya Menon" },
  { name: "Cobalt Robotics", contact: "Arjun Iyer" },
  { name: "Kestrel Cloud", contact: "Meera Reddy" },
  { name: "Solis Advisory", contact: "Sahil Jain" },
  { name: "Stratos Logistics", contact: "Neha Kapoor" },
  { name: "Harbor Legal", contact: "Aditya Rao" },
  { name: "Blue Oak Systems", contact: "Priya Shetty" },
  { name: "Evergreen Studio", contact: "Kabir Sethi" },
  { name: "Crescent Research", contact: "Anika Bhat" },
  { name: "Fernwell Design", contact: "Dev Patel" },
  { name: "SlatePath Services", contact: "Ishita Sen" },
  { name: "Bridgewater Systems", contact: "Nikhil Verma" },
];

const drivers = ["Rajesh Kumar", "Amit Verma", "Manoj Singh"];
const districts = ["Whitefield", "Indiranagar", "Electronic City", "Hebbal"];
const bottleCounts: Record<ProductSlug, number> = {
  "20l-jar": 0,
  "1l-bottle": 12,
  "500ml-bottle": 24,
  "glass-bottle": 24,
};

const demoProducts = [
  {
    id: "20l-jar",
    name: "20L Dispenser Jar",
    unit: "jar",
    priceMinor: 5400,
    reorderPoint: 24,
    availableTarget: 35,
  },
  {
    id: "1l-bottle",
    name: "1L Desk Bottle",
    unit: "case",
    priceMinor: 28800,
    reorderPoint: 18,
    availableTarget: 12,
  },
  {
    id: "500ml-bottle",
    name: "500ml Meeting Bottle",
    unit: "case",
    priceMinor: 33600,
    reorderPoint: 24,
    availableTarget: 43,
  },
  {
    id: "glass-bottle",
    name: "330ml Glass Bottle",
    unit: "crate",
    priceMinor: 84000,
    reorderPoint: 12,
    availableTarget: 6,
  },
] as const;
function offsetDay(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function offsetTime(time: string, offset: number) {
  const hour = Number(time.slice(0, 2));
  const minute = Number(time.slice(3));
  const value = Math.max(0, Math.min(1_439, hour * 60 + minute + offset));
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

export function createAdminDemoData(now: Date): AdminData {
  const asOf = businessClock(now);
  const monthStart = `${asOf.day.slice(0, 7)}-01`;
  const previousMonth = offsetDay(monthStart, -1).slice(0, 7);
  const companies = companyRecords.map(({ name, contact }, index) => ({
    id: `company-${index + 1}`,
    name,
    city: "Bengaluru",
    primaryContact: contact,
    billingContact: contact,
    phone: "",
    billingAddress: `${districts[index % districts.length]}, Bengaluru`,
    archived: false,
    primaryContactEmail: `${contact.toLowerCase().replaceAll(" ", ".")}@${name.toLowerCase().replaceAll(" ", "-")}.example`,
  }));
  const locations = companies.flatMap((company, index) => [
    {
      id: `${company.id}-1`,
      companyId: company.id,
      address: `${districts[index % districts.length]}, Bengaluru`,
      contact: company.primaryContact,
      instructions: "",
      archived: false,
      name: districts[index % districts.length] ?? "Bengaluru",
    },
    {
      id: `${company.id}-2`,
      companyId: company.id,
      address: `${districts[(index + 1) % districts.length]}, Bengaluru`,
      contact: company.primaryContact,
      instructions: "",
      archived: false,
      name: districts[(index + 1) % districts.length] ?? "Bengaluru",
    },
  ]);
  const orders: Order[] = [];
  const deliveries: Delivery[] = [];

  function addOrder(
    companyId: string,
    placedOn: string | null,
    requestedOn: string,
    productIndex: number,
    quantity: number,
    office = 1,
  ) {
    const product = demoProducts[productIndex % demoProducts.length];
    if (!product) throw new Error("A demo product is required");
    const id = `DP-${1001 + orders.length}`;
    const order = {
      id,
      companyId,
      locationId: `${companyId}-${office}`,
      placedOn,
      placementDay: placedOn ?? asOf.day,
      address:
        locations.find((location) => location.id === `${companyId}-${office}`)?.address ?? "",
      requestedOn,
      lines: [
        {
          id: `${id}-1`,
          productId: product.id,
          quantity,
          unitPriceMinor: product.priceMinor,
          productName: product.name,
          unit: product.unit,
          bottlesPerUnit: bottleCounts[product.id],
        },
      ],
    };
    orders.push(order);
    return order;
  }

  function addDelivery(
    order: Order,
    status: DeliveryStatus,
    windowStart: string,
    windowEnd: string,
    partial = false,
  ) {
    const id = `DEL-${2001 + deliveries.length}`;
    const day = order.requestedOn;
    const events: Delivery["events"] = [
      { status: "scheduled", day: order.placedOn ?? day, time: "00:00" },
    ];

    if (status !== "scheduled") {
      const update = day === asOf.day && asOf.time < windowStart ? asOf.time : windowStart;
      events.push({ status: "out-for-delivery", day, time: update });
      if (status !== "out-for-delivery") events.push({ status, day, time: update });
    }

    const lines = order.lines.map((line) => ({
      orderLineId: line.id,
      planned: line.quantity,
      dispatched: status === "scheduled" ? 0 : line.quantity,
      accepted: status === "delivered" ? line.quantity - (partial ? 2 : 0) : 0,
      returned: status === "failed" ? line.quantity : 0,
    }));

    deliveries.push({
      id,
      orderId: order.id,
      day,
      windowStart,
      windowEnd,
      lines,
      events,
      assignee: drivers[deliveries.length % drivers.length] ?? "Unassigned",
    });
  }

  companies.forEach((company, index) => {
    if (index < companies.length - 2) {
      for (let visit = 0; visit < 2; visit += 1) {
        const day = `${previousMonth}-${String(6 + visit * 12 + (index % 6)).padStart(2, "0")}`;
        addDelivery(
          addOrder(company.id, offsetDay(day, -2), day, index + visit, 8 + (index % 7)),
          "delivered",
          "10:00",
          "12:00",
        );
      }
    }

    if (asOf.day > monthStart) {
      const day = offsetDay(asOf.day, -1 - (index % (Number(asOf.day.slice(-2)) - 1)));
      addDelivery(
        addOrder(company.id, day, day, index + 1, 6 + (index % 6), 2),
        "delivered",
        "11:00",
        "13:00",
      );
    }

    const upcoming = offsetDay(asOf.day, 1 + (index % 3));
    addOrder(
      company.id,
      index % 7 === 6 ? null : asOf.day,
      upcoming,
      index + 2,
      5 + (index % 5),
      2,
    );
  });

  const run: { start: number; end: number; status: DeliveryStatus; partial?: boolean }[] = [
    { start: -100, end: -45, status: "delivered" },
    { start: -75, end: -20, status: "delivered", partial: true },
    { start: -55, end: -10, status: "failed" },
    { start: -25, end: 45, status: "out-for-delivery" },
    { start: -10, end: 60, status: "out-for-delivery" },
    { start: 25, end: 85, status: "scheduled" },
    { start: 80, end: 140, status: "scheduled" },
    { start: 140, end: 200, status: "scheduled" },
  ];
  run.forEach(({ start, end, status, partial }, index) => {
    const company = companies[index];
    if (company)
      addDelivery(
        addOrder(company.id, asOf.day, asOf.day, index, 8 + index),
        status,
        offsetTime(asOf.time, start),
        offsetTime(asOf.time, end),
        partial,
      );
  });

  const deliveryLines = deliveries.flatMap((delivery) => delivery.lines);
  const stockReservations = orders
    .filter((order) => order.placedOn)
    .flatMap((order) =>
      order.lines.map((line) => ({
        productId: line.productId,
        orderLineId: line.id,
        quantity:
          line.quantity -
          deliveryLines
            .filter((item) => item.orderLineId === line.id)
            .reduce((sum, item) => sum + item.dispatched - item.returned, 0),
      })),
    )
    .filter((reservation) => reservation.quantity > 0);

  const orderLines = new Map(
    orders.flatMap((order) => order.lines.map((line) => [line.id, line] as const)),
  );
  const stockMovements: StockMovement[] = deliveries.flatMap((delivery) =>
    delivery.lines.flatMap((line) => {
      const productId = orderLines.get(line.orderLineId)?.productId;
      if (!productId || !line.dispatched) return [];
      return [
        { productId, quantity: -line.dispatched, deliveryId: delivery.id, day: delivery.day },
        ...(line.returned
          ? [{ productId, quantity: line.returned, deliveryId: delivery.id, day: delivery.day }]
          : []),
      ];
    }),
  );
  const inventory = demoProducts.map((product) => ({
    productId: product.id,
    openingQuantity:
      product.availableTarget +
      stockReservations
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0) -
      stockMovements
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0),
  }));

  const acceptedLines = deliveries.flatMap((delivery) =>
    delivery.lines
      .filter((line) => line.accepted > 0)
      .map((line) => ({
        deliveryId: delivery.id,
        orderId: delivery.orderId,
        orderLineId: line.orderLineId,
        day: delivery.day,
        quantity: line.accepted,
        amountMinor: line.accepted * (orderLines.get(line.orderLineId)?.unitPriceMinor ?? 0),
      })),
  );
  const orderCompanies = new Map(orders.map((order) => [order.id, order.companyId]));
  const currentMonth = monthStart.slice(0, 7);
  const bills = [previousMonth, currentMonth].flatMap((month) =>
    companies
      .map((company, index) => ({
        id: `BILL-${month}-${index + 1}`,
        companyId: company.id,
        month,
        issuedOn: month === previousMonth ? offsetDay(monthStart, -1) : null,
        dueOn: month === previousMonth ? offsetDay(monthStart, 2 + (index % 7)) : null,
        billingAddress: company.billingAddress,
        settled: month === previousMonth && index % 3 !== 2,
        lines: acceptedLines.filter(
          (line) => line.day.startsWith(month) && orderCompanies.get(line.orderId) === company.id,
        ),
      }))
      .filter((bill) => bill.lines.length > 0),
  );
  const payments = bills.flatMap((bill, index) => {
    const total = bill.lines.reduce((sum, line) => sum + line.amountMinor, 0);
    const amountMinor = bill.settled ? total : index % 3 === 1 ? Math.floor(total / 2) : 0;
    return amountMinor > 0
      ? [
          {
            id: `PAY-${index + 1}`,
            billId: bill.id,
            amountMinor,
            method: adminPaymentMethods[index % adminPaymentMethods.length] ?? "Bank transfer",
            reference: `DEMO-${index + 1}`,
            actor: "Demo admin",
            day: bill.month === previousMonth ? offsetDay(monthStart, -1) : asOf.day,
          },
        ]
      : [];
  });

  return {
    asOf,
    monthStart,
    previousMonth,
    companies,
    contacts: companies.map((company, index): CompanyContact => ({
      id: `contact-${index + 1}`,
      companyId: company.id,
      name: company.primaryContact,
      role: "Operations",
      email: company.primaryContactEmail,
      phone: company.phone,
      archived: false,
    })),
    locations,
    products: demoProducts.map((product) => ({
      ...product,
      bottlesPerUnit: bottleCounts[product.id],
    })),
    drivers,
    warehouse: { id: "main", name: "Bengaluru warehouse" },
    adjustments: [] as StockAdjustment[],
    audit: [] as {
      id: string;
      record: string;
      action: string;
      actor: string;
      day: string;
      time: string;
      note: string;
    }[],
    orders,
    deliveries,
    stockReservations,
    stockMovements,
    inventory,
    acceptedLines,
    bills,
    payments,
  };
}
