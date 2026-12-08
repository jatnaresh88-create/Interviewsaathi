const crypto = require("crypto");

const allowedOrigins = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app"
]);

function setCors(req, res) {
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (country !== "IN") return res.status(403).json({ error: "Free video access is available only in India." });
  if (!secret) return res.status(500).json({ error: "Video access is not configured on the server." });

  const payload = Buffer.from(JSON.stringify({
    access: "iha-video",
    country: "IN",
    exp: Math.floor(Date.now() / 1000) + 315360000
  })).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return res.status(200).json({ token: payload + "." + signature });
};
