const ALLOWED_ORIGINS = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app"
]);

module.exports = async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch (_) { return {}; } })() : (req.body || {});
  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Valid email address required" });
  }
  const base = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!base || !token) return res.status(503).json({ error: "Email subscription service is not configured yet" });

  try {
    // Keep the key identical to send-job-alerts.js; email is the Redis set member.
    const key = "interviewsaathi:job-alert-subscribers";
    const response = await fetch(base.replace(/\\/$/, "") + "/sadd/" + encodeURIComponent(key) + "/" + encodeURIComponent(email), {
      method: "POST",
      headers: { Authorization: "Bearer " + token }
    });
    if (!response.ok) throw new Error("Subscriber storage failed");
    const result = await response.json();
    if (result.error) throw new Error("Redis rejected subscriber storage");
    return res.status(200).json({ ok: true, message: "You are subscribed to ADDA225 job alerts." });
  } catch (error) {
    console.error("Job alert subscription failed:", error.message);
    return res.status(500).json({ error: "Could not save subscription. Please try again later." });
  }
};
