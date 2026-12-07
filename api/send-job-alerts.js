module.exports = async function handler(req, res) {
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
    const listResponse = await fetch(redisUrl.replace(/\/$/, "") + "/smembers/interviewsaathi:job-alert-subscribers", {
      headers: { Authorization: "Bearer " + redisToken }
    });
    if (!listResponse.ok) throw new Error("Could not load subscribers");
    const subscribers = (await listResponse.json()).result || [];
    const safe = value => String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const html = "<h2>New Government Job Headlines – InterviewSaathi</h2><p>These are discovery listings. Verify the official notification, dates, eligibility and application link on the recruiting department's website before applying.</p><ul>" +
      jobs.map(job => "<li><strong>" + safe(job.title) + "</strong><br><a href=\"" + safe(job.source_url) + "\">Open source listing</a></li>").join("") +
      "</ul><p>InterviewSaathi · Your Career Partner</p>";
    let sent = 0;
    for (const email of subscribers) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + resendKey, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [email], subject: "New government job updates from InterviewSaathi", html })
      });
      if (response.ok) sent++;
    }
    return res.status(200).json({ sent, subscribers: subscribers.length });
  } catch (error) {
    return res.status(500).json({ error: "Could not send job alerts" });
  }
}
