const crypto = require("crypto");

const allowedOrigins = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app",
  "https://interviewsaathi.jatnaresh88.workers.dev"
]);

module.exports = function handler(req, res) {
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ valid: false, error: "Method not allowed" });

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return res.status(500).json({ valid: false, error: "Course access verification is not configured" });

  const token = String((req.body && req.body.token) || "");
  const requiredAccess = String((req.body && req.body.access) || "");
  const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
  if (!token || !["iha-text", "iha-video"].includes(requiredAccess)) {
    return res.status(400).json({ valid: false, error: "Missing course token or access type" });
  }
  if (!/^[A-Z]{2}$/.test(country) || country === "IN") {
    return res.status(403).json({ valid: false, error: "Paid international course access is only for verified visitors outside India" });
  }

  const parts = token.split(".");
  if (parts.length !== 2) return res.status(401).json({ valid: false, error: "Invalid course token" });
  const [payload, signature] = parts;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(expected), b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ valid: false, error: "Course token signature is invalid" });
  }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (data.access !== requiredAccess || data.paid !== true || data.country !== country ||
        !Number.isFinite(data.exp) || data.exp <= Math.floor(Date.now() / 1000)) {
      return res.status(403).json({ valid: false, error: "Course access expired or does not match this course or country" });
    }
    return res.status(200).json({ valid: true, access: data.access, expiresAt: data.exp });
  } catch (_) {
    return res.status(400).json({ valid: false, error: "Course token could not be read" });
  }
};
