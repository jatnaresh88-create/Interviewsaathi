const crypto = require("crypto");
const Razorpay = require("razorpay");

const allowedOrigins = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app",
  "https://interviewsaathi.jatnaresh88.workers.dev",
  "https://adda225.jatnaresh88.workers.dev"
]);

function setCors(req, res) {
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) { res.setHeader("Access-Control-Allow-Origin", origin); res.setHeader("Vary", "Origin"); }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) return res.status(500).json({ verified: false, error: "Payment gateway is not configured on the server" });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return res.status(400).json({ verified: false, error: "Missing payment details" });
  const expected = crypto.createHmac("sha256", secret).update(razorpay_order_id + "|" + razorpay_payment_id).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(String(razorpay_signature));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ verified: false, error: "Payment signature verification failed" });
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const [order, payment] = await Promise.all([razorpay.orders.fetch(razorpay_order_id), razorpay.payments.fetch(razorpay_payment_id)]);
    const plans = {
      "india-trial": { amount: 500, currency: "INR", country: "IN", access: "trial" },
      "india-premium-30-days": { amount: 14900, currency: "INR", country: "IN", access: "premium" },
      "international-text-course": { amount: 9900, currency: "USD", access: "text" },
      "international-video-course": { amount: 15000, currency: "USD", access: "video" }
    };
    const plan = order.notes && plans[order.notes.plan];
    const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
    if (!plan || order.amount !== plan.amount || order.currency !== plan.currency ||
        (plan.country && (order.notes.country !== "IN" || country !== "IN")) ||
        (!plan.country && (!order.notes.country || order.notes.country !== country)) ||
        payment.order_id !== order.id || payment.amount !== order.amount ||
        payment.currency !== order.currency || payment.status !== "captured") {
      return res.status(400).json({ verified: false, error: "Payment amount, country or capture status could not be confirmed" });
    }
    let videoToken = null;
    let accessToken = null;
    let courseToken = null;
    if (plan.access === "trial" || plan.access === "premium") {
      const payload = Buffer.from(JSON.stringify({
        access: "premium",
        plan: plan.access,
        paymentId: payment.id,
        country,
        exp: Math.floor(Date.now() / 1000) + (plan.access === "trial" ? 86400 : 30 * 86400)
      })).toString("base64url");
      const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
      accessToken = payload + "." + signature;
    }
    if (plan.access === "text" || plan.access === "video") {
      const payload = Buffer.from(JSON.stringify({
        access: plan.access === "text" ? "iha-text" : "iha-video",
        paid: true,
        country,
        paymentId: payment.id,
        exp: Math.floor(Date.now() / 1000) + 315360000
      })).toString("base64url");
      const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
      courseToken = payload + "." + signature;
      if (plan.access === "video") videoToken = courseToken;
    }
    return res.status(200).json({ verified: true, message: "Payment verified", plan: order.notes.plan, access: plan.access, paymentId: payment.id, videoToken, courseToken, accessToken });
  } catch (error) {
    console.error("Razorpay payment verification failed:", error.message);
    return res.status(500).json({ verified: false, error: "Unable to confirm payment with Razorpay" });
  }
};
