module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const secret = process.env.JOB_ALERT_CRON_SECRET;
  if (!secret || req.headers.authorization !== "Bearer " + secret) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.INTERVIEWSAATHI_FROM_EMAIL;
  if (!redisUrl || !redisToken || !resendKey || !from) {
    return res.status(503).json({ error: "Email alert service is not configured" });
  }
  const jobs = Array.isArray(req.body?.jobs) ? req.body.jobs.slice(0, 10) : [];
  if (!jobs.length) return res.status(200).json({ sent: 0, message: "No new jobs" });

  try {
    const listResponse = await fetch(redisUrl.replace(/\\/$/, "") + "/smembers/" + encodeURIComponent("interviewsaathi:job-alert-subscribers"), {
      headers: { Authorization: "Bearer " + redisToken }
    });
    if (!listResponse.ok) throw new Error("Could not load subscribers");
    const subscribers = (await listResponse.json()).result || [];
    const safe = value => String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const entries = jobs.map(job => {
      let url;
      try { url = new URL(String(job.source_url || "")); } catch (_) { return ""; }
      if (!["https:", "http:"].includes(url.protocol)) return "";
      return "<li><strong>" + safe(job.title) + "</strong><br><a href=\"" + safe(url.href) + "\">Open source listing</a></li>";
    }).filter(Boolean);
    if (!entries.length) return res.status(200).json({ sent: 0, subscribers: subscribers.length, message: "No valid source links" });
    const html = "<h2>New Government Job Headlines – ADDA225</h2><p>These are discovery listings. Verify the official notification, dates, eligibility and application link on the recruiting department's website before applying.</p><ul>" +
      entries.join("") + "</ul><p>ADDA225 · Education, Exams and Jobs</p>";
    let sent = 0;
    for (const email of subscribers) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + resendKey, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [email], subject: "New government job updates from ADDA225", html })
      });
      if (response.ok) sent++;
    }
    return res.status(200).json({ sent, subscribers: subscribers.length });
  } catch (error) {
    console.error("Job alert email failed:", error.message);
    return res.status(500).json({ error: "Could not send job alerts" });
  }
};
