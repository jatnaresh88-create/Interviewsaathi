module.exports = async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "https://jatnaresh88-create.github.io";
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const email = String(req.body?.email || "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Valid email address required" });
  }
  const base = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!base || !token) return res.status(503).json({ error: "Email subscription service is not configured yet" });

  try {
    const response = await fetch(base.replace(/\/$/, "") + "/sadd/interviewsaathi:job-alert-subscribers/" + encodeURIComponent(email), {
      headers: { Authorization: "Bearer " + token }
    });
    if (!response.ok) throw new Error("Subscriber storage failed");
    return res.status(200).json({ ok: true, message: "You are subscribed to InterviewSaathi job alerts." });
  } catch (error) {
    return res.status(500).json({ error: "Could not save subscription. Please try again later." });
  }
}
