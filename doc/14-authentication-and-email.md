# 14: Authentication and Email

## 1. Role and session checks

Supabase Auth verifies identity. The Render API looks up the verified user UUID for every protected request. Admins and staff enter the operations portal. Customers enter their own account and see only companies with an approved active membership. Access changes take effect on the next request. See [account roles and user flows](18-account-roles-and-user-flows.md) for setup and role permissions.

Vercel keeps the Supabase session in an encrypted, HTTP-only cookie. It refreshes expired sessions server-side. Sign-out clears the cookie and requests Supabase session revocation.

## 2. Supabase Auth mail

Install the [signup confirmation and password recovery templates](../drinkpure-api/emails/supabase/) in Supabase Auth. Template links go to a DrinkPure confirmation screen, where a form submission consumes the token. Set Supabase custom SMTP to use Resend with a verified sender domain. [Resend for Supabase SMTP](https://resend.com/docs/send-with-supabase-smtp)

## 3. Transactional mail

The API queues the welcome, company approval, and authenticated quote receipt emails. Public quotes continue to trigger the internal sales notification. Quote submission succeeds when the database saves it. The Render worker sends queued emails through Resend and records the provider ID. Read the attempts and retry timestamps before requeueing an exhausted job. [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)
