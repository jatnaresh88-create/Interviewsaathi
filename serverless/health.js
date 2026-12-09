// Public diagnostic endpoint: reports service configuration flags only; never returns secrets.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const allowedOrigins = new Set([
    "https://jatnaresh88-create.github.io",
    "https://interviewsaathi-web.vercel.app",
    "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app",
    "https://interviewsaathi.jatnaresh88.workers.dev",
    "https://adda225.jatnaresh88.workers.dev"
  ]);
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const configured = name => Boolean(process.env[name]);
  const services = {
    payments: configured("RAZORPAY_KEY_ID") && configured("RAZORPAY_KEY_SECRET"),
    aiCoach: configured("GEMINI_API_KEY") || configured("OPENAI_API_KEY"),
    signIn: configured("SUPABASE_URL") && configured("SUPABASE_ANON_KEY"),
    jobAlertStorage: configured("UPSTASH_REDIS_REST_URL") && configured("UPSTASH_REDIS_REST_TOKEN"),
    jobAlertEmail: configured("RESEND_API_KEY") && configured("INTERVIEWSAATHI_FROM_EMAIL"),
    jobAlertScheduler: configured("JOB_ALERT_CRON_SECRET")
  };
  return res.status(200).json({
    ok: true,
    status: services.payments ? "payments_configured" : "payments_not_configured",
    services,
    aiProvider: configured("GEMINI_API_KEY") ? "gemini" : configured("OPENAI_API_KEY") ? "openai" : "not_configured",
    checkedAt: new Date().toISOString()
  });
};
