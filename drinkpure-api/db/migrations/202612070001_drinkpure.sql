begin;

create schema drinkpure;
revoke all on schema drinkpure from public;

create table drinkpure.staff (
  user_id uuid primary key references auth.users(id),
  active boolean not null default true
);

create table drinkpure.workspace_lock (id int primary key check (id = 1));
insert into drinkpure.workspace_lock values (1);

create table drinkpure.companies (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id)
);
create table drinkpure.contacts (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  company_id text generated always as (payload->>'companyId') stored not null references drinkpure.companies(id)
);
create table drinkpure.locations (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  company_id text generated always as (payload->>'companyId') stored not null references drinkpure.companies(id),
  unique (id, company_id)
);
create table drinkpure.products (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id)
);
create table drinkpure.drivers (
  id text primary key,
  name text not null unique,
  active boolean not null default true
);
create table drinkpure.warehouse (
  id text primary key check (id = 'main'),
  name text not null
);

create table drinkpure.orders (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  company_id text generated always as (payload->>'companyId') stored not null references drinkpure.companies(id),
  location_id text generated always as (payload->>'locationId') stored not null,
  foreign key (location_id, company_id) references drinkpure.locations(id, company_id)
);
create table drinkpure.deliveries (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  order_id text generated always as (payload->>'orderId') stored not null references drinkpure.orders(id)
);
create table drinkpure.adjustments (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  product_id text generated always as (payload->>'productId') stored not null references drinkpure.products(id)
);
create table drinkpure.bills (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  company_id text generated always as (payload->>'companyId') stored not null references drinkpure.companies(id),
  month text generated always as (payload->>'month') stored not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  unique (company_id, month)
);
create table drinkpure.payments (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id),
  bill_id text generated always as (payload->>'billId') stored not null references drinkpure.bills(id),
  reference text generated always as (lower(payload->>'reference')) stored not null,
  unique (bill_id, reference)
);
create table drinkpure.audit (
  id text primary key,
  payload jsonb not null check (payload->>'id' is not distinct from id)
);
create index contacts_company on drinkpure.contacts(company_id);
create index locations_company on drinkpure.locations(company_id);
create index orders_company on drinkpure.orders(company_id);
create index deliveries_order on drinkpure.deliveries(order_id);
create index adjustments_product on drinkpure.adjustments(product_id);

create table drinkpure.quotes (
  id uuid primary key,
  payload jsonb not null,
  source_hash text not null,
  created_at timestamptz not null default now()
);
create index quotes_source_window on drinkpure.quotes(source_hash, created_at);
create table drinkpure.email_outbox (
  quote_id uuid primary key references drinkpure.quotes(id),
  attempts int not null default 0,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  provider_id text
);
create index email_outbox_pending on drinkpure.email_outbox(next_attempt_at) where sent_at is null;

-- Operational catalog only. Stock starts at zero until staff record a receipt.
insert into drinkpure.warehouse (id, name) values ('main', 'Bengaluru warehouse');
insert into drinkpure.products (id, payload) values
  ('20l-jar', '{"id":"20l-jar","name":"20L Dispenser Jar","unit":"jar","bottlesPerUnit":0,"priceMinor":5400,"reorderPoint":24}'),
  ('1l-bottle', '{"id":"1l-bottle","name":"1L Desk Bottle","unit":"case","bottlesPerUnit":12,"priceMinor":28800,"reorderPoint":18}'),
  ('500ml-bottle', '{"id":"500ml-bottle","name":"500ml Meeting Bottle","unit":"case","bottlesPerUnit":24,"priceMinor":33600,"reorderPoint":24}'),
  ('glass-bottle', '{"id":"glass-bottle","name":"330ml Glass Bottle","unit":"crate","bottlesPerUnit":24,"priceMinor":84000,"reorderPoint":12}');

commit;
