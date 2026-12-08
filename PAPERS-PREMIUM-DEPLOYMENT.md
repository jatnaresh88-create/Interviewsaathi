# ADDA225 Previous Papers Premium — ₹49 / 15 days

## Important deployment status
These files provide the recurring-subscription backend foundation. Do not enable live billing until Supabase and Razorpay are configured and the full test checklist passes. The current previous-papers page is an official-source directory; external government PDFs are hosted by those authorities and cannot be access-controlled by ADDA225. Only PDFs hosted and served by ADDA225 through a server-side entitlement check can be paywalled.

## Supabase setup
1. Create/choose the Supabase project and enable Email OTP sign-in. Add `https://jatnaresh88-create.github.io/Interviewsaathi/previous-papers.html` to Supabase Auth's allowed redirect URLs.
2. Run `supabase/previous-papers-premium.sql`, then `supabase/papers-premium-auth-migration.sql`.
3. Add Vercel environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Keep the service-role key server-only.
4. Deploy this repository's `api/` functions to the Vercel project. The static GitHub Pages site calls the Vercel API.

## Razorpay setup
1. Create a Razorpay Plan with amount ₹49 (4900 paise), currency INR, period `daily`, and interval `15` (every 15 days). Razorpay documents daily intervals with a minimum of 7. The subscription API is configured for 120 billing cycles; this is a long-running mandate, not literally infinite.
2. Set Vercel variables: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_PAPERS_PLAN_ID`, `RAZORPAY_PAPERS_WEBHOOK_SECRET`.
3. Add webhook URL `https://interviewsaathi-web.vercel.app/api/razorpay-paper-webhook`.
4. Subscribe to `subscription.activated`, `subscription.charged`, `subscription.halted`, `subscription.cancelled`, `subscription.completed`, `subscription.paused`, and `subscription.resumed`.

## Frontend integration still required
The site must load Supabase JS, call `/api/public-config`, offer email OTP sign-in, call `/api/create-paper-subscription` with the signed-in user's access token, then open Razorpay Checkout with the returned `subscriptionId`. Do not unlock PDFs based on the Checkout success callback; read `paper_entitlements` from Supabase after the verified webhook updates it.

## Test before launch
Test consent/mandate, first debit, recurring debit, failed debit, webhook retries, cancellation, expiry, sign-in on a second device, and access denial for a non-paying account. Clearly disclose the recurring amount and 15-day billing interval before the customer authorizes AutoPay. Provide a visible subscription management/cancellation route.
