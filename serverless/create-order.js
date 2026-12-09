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
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
  if (req.method === "GET") {
    return res.status(200).json({ country, isIndia: country === "IN", detected: /^[A-Z]{2}$/.test(country), paymentConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return res.status(500).json({ error: "Payment gateway is not configured on the server" });
  if (!/^[A-Z]{2}$/.test(country)) return res.status(403).json({ error: "Your country could not be verified. Please retry from your normal network." });

  const plans = {
    trial: { amount: 500, currency: "INR", name: "india-trial", days: 1, indiaOnly: true },
    premium_monthly: { amount: 14900, currency: "INR", name: "india-premium-30-days", days: 30, indiaOnly: true },
    international_text: { amount: 9900, currency: "USD", name: "international-text-course", days: 0, internationalOnly: true },
    international_video: { amount: 15000, currency: "USD", name: "international-video-course", days: 0, internationalOnly: true }
  };
  const plan = plans[req.body && req.body.plan];
  if (!plan) return res.status(400).json({ error: "Invalid payment plan" });
  if (plan.indiaOnly && country !== "IN") return res.status(403).json({ error: "₹5 and ₹149 plans are available only in India." });
  if (plan.internationalOnly && country === "IN") return res.status(403).json({ error: "International USD courses are available only outside India. Hindi Academy content is free in India." });


  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: plan.currency,
      receipt: "a225_" + plan.name.replace(/[^a-z0-9]/gi, "") + "_" + Date.now(),
      notes: { plan: plan.name, access_days: String(plan.days), product: "ADDA225", country }
    });
    return res.status(200).json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId, plan: plan.name, accessDays: plan.days, country });
  } catch (error) {
    console.error("Razorpay order creation failed:", error.message);
    return res.status(500).json({ error: "Unable to create payment order. Confirm that international USD payments are enabled in Razorpay for dollar courses." });
  }
};
