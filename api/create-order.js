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
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(500).json({ error: "Payment gateway is not configured on the server" });
  }

  const plans = {
    trial: { amount: 500, name: "1-day-trial", days: 1 },
    premium_monthly: { amount: 14900, name: "premium-monthly", days: 30 }
  };
  const plan = plans[req.body && req.body.plan];
  if (!plan) return res.status(400).json({ error: "Invalid payment plan" });

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: "INR",
      receipt: "is_" + plan.name.replace(/[^a-z0-9]/gi, "") + "_" + Date.now(),
      notes: { plan: plan.name, access_days: String(plan.days), product: "InterviewSaathi" }
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      plan: plan.name,
      accessDays: plan.days
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error.message);
    return res.status(500).json({ error: "Unable to create payment order" });
  }
};
