# Previous Papers Premium (₹49 / 15 days)

## Status
This is the database foundation only. Do not advertise AutoPay as active until the setup below is completed and tested in Razorpay test mode.

## Supabase
1. Create a Supabase project.
2. Run `supabase/previous-papers-premium.sql` in SQL Editor.
3. Add these Vercel environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never expose in browser)
4. Enable Supabase Auth and configure the site's sign-in flow. Premium access must be tied to an authenticated user.

## Razorpay
1. Create a Razorpay Plan in the dashboard for INR 49 every 15 days (interval 15 days).
2. Add Vercel environment variables:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_PAPERS_PLAN_ID`
   - `RAZORPAY_WEBHOOK_SECRET`
3. Configure a webhook endpoint after its handler is deployed; subscribe to subscription activation/charge/cancellation events.
4. Test mandate consent, first charge, recurring charge, failed charge, cancellation and webhook retries in test mode before enabling live payments.

## Important
- Recurring debit is enabled only after the customer explicitly authorizes the mandate in Razorpay Checkout.
- A clear Manage Subscription / cancellation path must remain available.
- The server must grant or extend access only after a verified Razorpay webhook confirms a successful captured recurring payment.
- Old paper links must not be treated as protected until they are served through an authenticated entitlement check. External commission/board URLs cannot be secured by hiding a link in the browser.
