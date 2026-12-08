const Razorpay = require("razorpay");

const ORIGIN = "https://jatnaresh88-create.github.io";
function cors(req, res) {
  if (req.headers.origin === ORIGIN) res.setHeader("Access-Control-Allow-Origin", ORIGIN);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}
async function getUser(token) {
  const base = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!base || !anon) throw new Error("Supabase is not configured");
  const response = await fetch(base.replace(/\/$/, "") + "/auth/v1/user", {
    headers: { apikey: anon, Authorization: "Bearer " + token }
  });
  if (!response.ok) return null;
  return response.json();
}
module.exports = async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Please sign in first" });
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const planId = process.env.RAZORPAY_PAPERS_PLAN_ID;
  if (!keyId || !keySecret || !planId) return res.status(503).json({ error: "Razorpay recurring plan is not configured" });
  try {
    const user = await getUser(token);
    if (!user || !user.id || !user.email) return res.status(401).json({ error: "Valid signed-in account required" });
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      total_count: 120,
      quantity: 1,
      customer_notify: 1,
      notes: { product: "ADDA225 Previous Papers", supabase_user_id: user.id, billing_cycle: "15_days" }
    });
    return res.status(200).json({
      subscriptionId: subscription.id,
      keyId,
      email: user.email,
      name: user.user_metadata && user.user_metadata.full_name || ""
    });
  } catch (error) {
    console.error("Create paper subscription:", error.message);
    return res.status(500).json({ error: "Unable to create subscription" });
  }
};
