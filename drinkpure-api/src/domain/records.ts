export type ProductSlug = "20l-jar" | "1l-bottle" | "500ml-bottle" | "glass-bottle";
export type DeliveryStatus =
  "scheduled" | "out-for-delivery" | "delivered" | "failed" | "cancelled";
export const adminPaymentMethods = ["UPI", "Bank transfer", "Cheque", "Cash"] as const;

export interface OrderLine {
  id: string;
  productId: ProductSlug;
  quantity: number;
  unitPriceMinor: number;
  productName?: string;
  unit?: string;
  bottlesPerUnit?: number;
  cancelled?: number;
}

export interface Order {
  id: string;
  companyId: string;
  locationId: string;
  placedOn: string | null;
  requestedOn: string;
  lines: OrderLine[];
  placementDay?: string;
  address?: string;
  confirmedAt?: string;
  closeReason?: string;
}

export interface Delivery {
  id: string;
  orderId: string;
  day: string;
  windowStart: string;
  windowEnd: string;
  assignee?: string;
  lines: {
    orderLineId: string;
    planned?: number;
    dispatched: number;
    accepted: number;
    returned: number;
    damaged?: number;
  }[];
  events: {
    status: DeliveryStatus;
    day: string;
    time: string;
    reason?: string;
    actor?: string;
    kind?: string;
    stockReturns?: { orderLineId: string; quantity: number }[];
  }[];
}

export interface Company {
  id: string;
  name: string;
  city: string;
  primaryContact: string;
  primaryContactEmail: string;
  billingContact: string;
  phone: string;
  billingAddress: string;
  archived: boolean;
}

export interface CompanyContact {
  id: string;
  companyId: string;
  name: string;
  role: "Operations" | "Billing";
  email: string;
  phone: string;
  archived: boolean;
}

export interface CompanyLocation {
  id: string;
  companyId: string;
  name: string;
  address: string;
  contact: string;
  instructions: string;
  archived: boolean;
}

export interface ProductRecord {
  id: ProductSlug;
  name: string;
  unit: "jar" | "case" | "crate";
  bottlesPerUnit: number;
  priceMinor: number;
  reorderPoint: number;
}

export interface StockMovement {
  productId: ProductSlug;
  quantity: number;
  deliveryId: string;
  day: string;
  time?: string;
  actor?: string;
  reason?: string;
}

export interface StockAdjustment {
  id: string;
  productId: ProductSlug;
  quantity: number;
  kind: "receipt" | "count" | "damage" | "return" | "empty-jar";
  day: string;
  time: string;
  actor: string;
  reason: string;
  reference: string;
}

export interface AcceptedLine {
  deliveryId: string;
  orderId: string;
  orderLineId: string;
  day: string;
  quantity: number;
  amountMinor: number;
}

export interface Bill {
  id: string;
  companyId: string;
  month: string;
  issuedOn: string | null;
  dueOn: string | null;
  billingAddress: string;
  settled: boolean;
  lines: AcceptedLine[];
}

export interface Payment {
  id: string;
  billId: string;
  amountMinor: number;
  method: (typeof adminPaymentMethods)[number];
  reference: string;
  actor: string;
  day: string;
}

export interface AuditEntry {
  id: string;
  record: string;
  action: string;
  actor: string;
  day: string;
  time: string;
  note: string;
  fingerprint?: string;
  actorId?: string;
}

export interface AdminData {
  asOf: { day: string; time: string };
  monthStart: string;
  previousMonth: string;
  companies: Company[];
  contacts: CompanyContact[];
  locations: CompanyLocation[];
  orders: Order[];
  deliveries: Delivery[];
  products: ProductRecord[];
  drivers: string[];
  warehouse: { id: string; name: string };
  adjustments: StockAdjustment[];
  audit: AuditEntry[];
  inventory: { productId: ProductSlug; openingQuantity: number }[];
  stockMovements: StockMovement[];
  stockReservations: { productId: ProductSlug; orderLineId: string; quantity: number }[];
  acceptedLines: AcceptedLine[];
  bills: Bill[];
  payments: Payment[];
}

const timezone = "Asia/Kolkata";
const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: timezone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: timezone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function businessClock(now: Date) {
  return { day: dayFormat.format(now), time: timeFormat.format(now) };
}
