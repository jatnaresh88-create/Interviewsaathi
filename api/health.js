// Public diagnostic endpoint: reports configuration status only, never secret values.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "https://jatnaresh88-create.github.io");
  res.setHeader("Vary", "Origin");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const configured = name => Boolean(process.env[name]);
  const services = {
    aiCoach: configured("OPENAI_API_KEY"),
    signIn: configured("SUPABASE_URL") && configured("SUPABASE_ANON_KEY"),
    jobAlertStorage: configured("UPSTASH_REDIS_REST_URL") && configured("UPSTASH_REDIS_REST_TOKEN"),
    jobAlertEmail: configured("RESEND_API_KEY") && configured("INTERVIEWSAATHI_FROM_EMAIL"),
    jobAlertScheduler: configured("JOB_ALERT_CRON_SECRET")
  };
  const ready = Object.values(services).every(Boolean);
  return res.status(200).json({
    ok: true,
    status: ready ? "ready" : "needs_configuration",
    services,
    checkedAt: new Date().toISOString()
  });
};
