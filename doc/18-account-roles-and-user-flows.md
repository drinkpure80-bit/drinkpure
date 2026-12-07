# 18: Account Roles and User Flows

## Account flows

| Profile | Entry point | What they can do |
| --- | --- | --- |
| Admin | Sign in at `/account/sign-in` or `/admin/sign-in`, then open **Account access** from the dashboard | Run all operations, approve or revoke company memberships, and grant or revoke staff access. Access changes record the administrator and affected account. |
| Staff | Sign in at `/admin/sign-in` after an administrator grants access | Manage companies, contacts, stock, dated bottle orders, deliveries, bills, and payments. The company profile shows this month's ordered bottles, the bill as of today, and the previous bill's settlement flag. |
| Customer | Sign up with email and password, confirm the email, or continue with Google, then open `/account` | Request company access and view placed orders, delivery windows and statuses, bill balances, and recorded payments for approved companies. Staff record orders and payment changes. |

A user can hold memberships in multiple companies and filter the account view by company. A company name entered in a request is a note for an administrator. The administrator confirms the requester independently and selects the matching company record. Revocation takes effect on the next request. For a new staff member, have them sign up and sign in once, then grant staff access from **Account access**. Existing operator rows start with the staff role.

## Supabase setup and first administrator

1. Apply the SQL files in [migration order](../drinkpure-api/db/migrations/). Configure the dedicated backend connection using the [database bootstrap guide](../drinkpure-api/doc/02-database-schema.md).
2. In Supabase Auth, enable email signup and email confirmation. Set the Site URL to the canonical Vercel frontend origin. Add the frontend's exact `/account/callback` URL to the redirect allowlist. Use separate settings and test identities for staging.
3. Enable Google in Supabase with the Google OAuth client ID and secret. Add the Supabase provider callback URL to the Google OAuth client. The application exchanges the returned code on the server. [Google sign-in configuration](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
4. Verify that `drinkpure80@gmail.com` has a confirmed user in the target Supabase project. Run the following through a privileged database session. The query uses the verified user's UUID and returns the active admin row. If it returns zero rows, finish email verification and run it again.

```sql
insert into drinkpure.staff (user_id, role, active)
select id, 'admin', true
from auth.users
where lower(email) = 'drinkpure80@gmail.com'
  and email_confirmed_at is not null
on conflict (user_id) do update set role = excluded.role, active = true
returning user_id, role, active;
```

The API checks Supabase's verified identity and the database role on each protected request. The admin role is provisioned from a privileged database session. The app's database login can grant staff access and company memberships through the administrator workflow.

## Email and deployment

1. Verify the sender domain in Resend. Set the custom SMTP credentials in Supabase, then install the [confirmation and recovery templates](../drinkpure-api/emails/supabase/). Turn off link tracking for auth mail so its original URLs reach customers. [Resend SMTP setup for Supabase](https://resend.com/docs/send-with-supabase-smtp)
2. Set `DRINKPURE_SITE_URL` to the Vercel origin on Render. Set the Resend API key and sender there for welcome, company approval, and quote receipt emails. An authenticated quote receives a customer receipt when its contact email matches the verified account email. Internal quote notifications continue to use the configured sales inbox.
3. Deploy Render with the [API env example](../drinkpure-api/.env.example) and Vercel with the [UI env example](../drinkpure-ui/.env.example). Use the same internal API key in both services and a separate session secret on Vercel.
4. Verify an email signup and password reset, a Google signup, an admin grant and revocation, and a staff order through delivery and billing. Verify that a customer for another company cannot see those records.
