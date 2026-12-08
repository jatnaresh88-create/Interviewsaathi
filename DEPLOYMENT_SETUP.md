# InterviewSaathi / ADDA225 — launch configuration checklist

The GitHub Pages frontend and Vercel API are separate deployments.

## 1. Vercel project
Project expected by the frontend: `interviewsaathi-web`
API base URL: `https://interviewsaathi-web.vercel.app`

In Vercel → Project → Settings → Environment Variables, add the following values for Production (and Preview if you test Preview deployments). Never commit secret values to GitHub or paste them into public files.

### AI Interview Coach (low-cost Gemini option)
- `GEMINI_API_KEY` — create a free API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
- Optional: `GEMINI_MODEL` — defaults to `gemini-3.8-flash`; change only if the model is available to your API key.
- The backend uses Gemini when `GEMINI_API_KEY` is set. If it is absent, it can continue using `OPENAI_API_KEY` as a fallback.
- Free-tier availability and request limits apply. Google states that free-tier content may be used to improve its products; do not send sensitive personal information on the free tier. For production candidate data, review Google's paid-tier privacy terms before enabling billing.

### Sign-in and study account
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

For server-side paper entitlement/webhook features only (payment-related; intentionally not changed in this update):
- `SUPABASE_SERVICE_ROLE_KEY`

### Job alert email subscriptions
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `RESEND_API_KEY`
- `INTERVIEWSAATHI_FROM_EMAIL` — a sender address verified in Resend
- `JOB_ALERT_CRON_SECRET` — a long random secret shared only with GitHub Actions

Set `ALLOWED_ORIGIN` to `https://jatnaresh88-create.github.io`.

After adding or changing environment variables, redeploy the Vercel project. The health endpoint only reports true/false status and never returns secret values:
`https://interviewsaathi-web.vercel.app/api/health`

## 2. GitHub Actions secrets

Repository → Settings → Secrets and variables → Actions → New repository secret:

- `INTERVIEWSAATHI_API_URL` = `https://interviewsaathi-web.vercel.app`
- `JOB_ALERT_CRON_SECRET` = exactly the same value as the Vercel `JOB_ALERT_CRON_SECRET`

Then run the workflows manually once:
- Actions → Refresh InterviewSaathi Government Jobs → Run workflow
- Actions → Refresh InterviewSaathi Daily News → Run workflow

The scheduled feeds run every six hours. Job listings from third-party RSS sources are discovery leads and must be verified on the recruiting authority's official website before applying.

## 3. Previous-paper PDFs

The current page links to official exam-board paper/answer-key portals. It does not yet host a complete India-wide archive of verified PDF files. To publish a specific PDF, obtain the original paper and final answer key from the exam authority and add the files to the site/library with exam, year, state, language and source URL metadata. Do not upload coaching-centre scans or unverified answer keys as official material.

## 4. Final browser checks

After deployments, test on a real Android browser:
- Open the homepage and refresh once to clear the older app shell.
- Open each Book Library folder.
- Start a practice/live test and submit an answer.
- Open the government jobs and daily news feeds.
- Submit the job-alert email form and confirm the success message.
- Sign-in and paid access are dependent on the separately configured Supabase/Razorpay services.

## Payment boundary

Razorpay order creation, payment verification, recurring mandate and webhook configuration were not modified by this checklist update.

Deployment check: Vercel should discover exactly one API Function, `api/[...path].js`. The individual route handlers live in `serverless/` and are imported by that catch-all; do not move them back into `api/`, or the Hobby 12-Function deployment limit can be exceeded.
