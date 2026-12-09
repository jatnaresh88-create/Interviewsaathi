const crypto = require("crypto");

const allowedOrigins = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app",
  "https://interviewsaathi.jatnaresh88.workers.dev",
  "https://adda225.jatnaresh88.workers.dev"
]);

module.exports = function handler(req, res) {
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) { res.setHeader("Access-Control-Allow-Origin", origin); res.setHeader("Vary", "Origin"); }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ active: false, error: "Method not allowed" });
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return res.status(500).json({ active: false, error: "Payment access is not configured" });
  const token = String((req.body && req.body.token) || "");
  const parts = token.split(".");
  if (parts.length !== 2) return res.status(401).json({ active: false, error: "Invalid access token" });
  const expected = crypto.createHmac("sha256", secret).update(parts[0]).digest("base64url");
  const a = Buffer.from(expected), b = Buffer.from(parts[1]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ active: false, error: "Invalid access token signature" });
  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (payload.access !== "premium" || payload.plan !== "premium" || !payload.paymentId || payload.country !== "IN" || !Number.isFinite(payload.exp) || payload.exp <= now) {
      return res.status(403).json({ active: false, error: "Premium access has expired" });
    }
    return res.status(200).json({ active: true, plan: payload.plan, downloadAllowed: payload.plan === "premium", expiresAt: new Date(payload.exp * 1000).toISOString(), paymentId: payload.paymentId });
  } catch (_) {
    return res.status(400).json({ active: false, error: "Malformed access token" });
  }
};
