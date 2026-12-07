# 14: Authentication and Email

## 1. Admin access

1. Create a staff account in Supabase Auth and grant access using its UUID in `drinkpure.staff`.
2. Staff submit email and password on `/admin/sign-in`. Render exchanges them with Supabase Auth, confirms the account is active, and returns tokens to the Vercel server.
3. Vercel encrypts the session in an HTTP-only cookie. Render checks the user and staff status on admin reads and writes. Expired sessions refresh through Supabase; invalid sessions return to sign-in.
4. Sign-out clears the browser session and requests Supabase session revocation. Set `staff.active` to false to block subsequent admin requests for an account.

## 2. Quote notifications

1. The public quote form validates the submission and sends it through the Vercel server.
2. The API saves the quote and notification job together in Postgres. A confirmed save is enough to show success on the website.
3. If configured, the Render worker claims pending jobs and sends a plain-text email to the internal sales inbox through Resend. The work email becomes the reply-to address.
4. The worker records the provider ID on success. Failures retry with a delay, up to six attempts. Check the outbox for exhausted jobs before requeuing. [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)

## 3. Auth emails

Use a Resend-verified sender domain for authentication emails. Set Resend SMTP in Supabase Auth for confirmation, invitation, and recovery emails sent by Supabase. The public DrinkPure sign-in page uses password sign-in. [Resend for Supabase SMTP](https://resend.com/docs/send-with-supabase-smtp)
