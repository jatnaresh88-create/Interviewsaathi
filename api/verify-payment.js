const crypto = require("crypto");
const Razorpay = require("razorpay");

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

  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) {
    return res.status(500).json({ verified: false, error: "Payment gateway is not configured on the server" });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: "Missing payment details" });
  }

  const expected = crypto.createHmac("sha256", secret)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(String(razorpay_signature));
  const signatureValid = expectedBuffer.length === suppliedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, suppliedBuffer);

  if (!signatureValid) {
    return res.status(400).json({ verified: false, error: "Payment signature verification failed" });
  }

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const [order, payment] = await Promise.all([
      razorpay.orders.fetch(razorpay_order_id),
      razorpay.payments.fetch(razorpay_payment_id)
    ]);

    const expectedAmounts = { "1-day-trial": 500, "premium-monthly": 14900 };
    const plan = order.notes && order.notes.plan;
    if (!expectedAmounts[plan] || order.amount !== expectedAmounts[plan] ||
        payment.order_id !== order.id || payment.amount !== order.amount ||
        payment.currency !== "INR" || payment.status !== "captured") {
      return res.status(400).json({ verified: false, error: "Payment amount or capture status could not be confirmed" });
    }

    return res.status(200).json({
      verified: true,
      message: "Payment verified",
      plan,
      accessDays: plan === "premium-monthly" ? 30 : 1,
      paymentId: payment.id
    });
  } catch (error) {
    console.error("Razorpay payment verification failed:", error.message);
    return res.status(500).json({ verified: false, error: "Unable to confirm payment with Razorpay" });
  }
};
