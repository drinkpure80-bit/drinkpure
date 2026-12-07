import { renderAccountEmail, renderEmail, type AccountEmailKind, type EmailContent } from "./email-templates.ts";
import type { Database } from "./database.ts";
import type { QuoteFormValues } from "./domain/quote.ts";

export type EmailSettings = { key: string; from: string; to: string };

export async function deliverQueuedEmails(
  db: Database,
  settings: EmailSettings,
  transport = fetch,
) {
  const { rows } = await db.query<{ quote_id: string; payload: QuoteFormValues }>(`
    with due as (
      select quote_id from drinkpure.email_outbox
      where sent_at is null and attempts < 6 and next_attempt_at <= now()
      order by next_attempt_at
      limit 8
      for update skip locked
    ), claimed as (
      update drinkpure.email_outbox o
      set attempts = attempts + 1, next_attempt_at = now() + interval '5 minutes'
      from due
      where o.quote_id = due.quote_id
      returning o.quote_id
    )
    select claimed.quote_id, q.payload from claimed
    join drinkpure.quotes q on q.id = claimed.quote_id
  `);

  await Promise.all(
    rows.map(async ({ quote_id, payload }) => {
      try {
        const content = renderEmail("DrinkPure corporate quote request", [
          `Quote: ${quote_id}`, `Company: ${payload.companyName}`, `Contact: ${payload.contactPerson}`,
          `Email: ${payload.workEmail}`, `Phone: ${payload.phone || "—"}`, `Employees: ${payload.employees}`,
          `Products: ${payload.products.join(", ")}`, `Plan: ${payload.plan}`,
          `Frequency: ${payload.deliveryFrequency}`, `Notes: ${payload.message || "—"}`,
        ]);
        const providerId = await sendEmail(transport, settings, settings.to, `drinkpure-quote/${quote_id}`, content, payload.workEmail);
        await db.query(
          "update drinkpure.email_outbox set sent_at = now(), provider_id = $2 where quote_id = $1",
          [quote_id, providerId],
        );
      } catch {
        console.error("Quote email attempt failed for quote", quote_id);
      }
    }),
  );
}

async function sendEmail(transport: typeof fetch, settings: EmailSettings, recipient: string,
  key: string, content: EmailContent, replyTo?: string) {
  const response = await transport("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(8_000),
    headers: { Authorization: `Bearer ${settings.key}`, "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from: settings.from, to: [recipient], ...content, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}.`);
  const { id } = await response.json() as { id?: string };
  if (!id) throw new Error("Missing provider ID.");
  return id;
}

export async function deliverAccountEmails(db: Database, settings: EmailSettings, siteUrl: string, transport = fetch) {
  const { rows } = await db.query<{ id: string; recipient: string; kind: AccountEmailKind; company_name: string | null }>(`
    with due as (
      select j.id from drinkpure.account_email_jobs j
      where j.sent_at is null and j.attempts < 6 and j.next_attempt_at <= now()
        and (j.kind <> 'company-access' or exists (
          select 1 from drinkpure.customer_memberships m
          where m.user_id = j.user_id and m.company_id = j.company_id and m.active
        ))
      order by j.next_attempt_at limit 8 for update of j skip locked
    )
    update drinkpure.account_email_jobs j
    set attempts = attempts + 1, next_attempt_at = now() + interval '5 minutes'
    from due where j.id = due.id returning j.id, j.recipient, j.kind, j.company_name
  `);
  await Promise.all(rows.map(async (job) => {
    try {
      const content = renderAccountEmail(job.kind, siteUrl, job.company_name);
      const providerId = await sendEmail(transport, settings, job.recipient, `drinkpure-account/${job.id}`, content);
      await db.query("update drinkpure.account_email_jobs set sent_at = now(), provider_id = $2 where id = $1", [job.id, providerId]);
    } catch {
      console.error("Account email attempt failed for job", job.id);
    }
  }));
}
