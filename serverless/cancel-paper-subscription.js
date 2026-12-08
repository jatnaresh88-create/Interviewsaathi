const Razorpay = require("razorpay");
const ORIGIN = "https://jatnaresh88-create.github.io";
function cors(req, res) {
  if (req.headers.origin === ORIGIN) res.setHeader("Access-Control-Allow-Origin", ORIGIN);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}
async function currentUser(token) {
  const r = await fetch(process.env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", {
    headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: "Bearer " + token }
  });
  return r.ok ? r.json() : null;
}
module.exports = async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Please sign in first" });
  try {
    const user = await currentUser(token);
    if (!user || !user.id) return res.status(401).json({ error: "Please sign in first" });
    const base = process.env.SUPABASE_URL.replace(/\/$/, "");
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!key) return res.status(503).json({ error: "Subscription service is not configured" });
    const rows = await fetch(base + "/rest/v1/paper_subscriptions?user_id=eq." + encodeURIComponent(user.id) + "&status=in.(active,authenticated,pending)&select=razorpay_subscription_id&order=created_at.desc&limit=1", {
      headers: { apikey: key, Authorization: "Bearer " + key }
    });
    if (!rows.ok) throw new Error("Unable to find subscription");
    const subscriptions = await rows.json();
    if (!subscriptions.length) return res.status(404).json({ error: "No active subscription found" });
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const result = await razorpay.subscriptions.cancel(subscriptions[0].razorpay_subscription_id, true);
    return res.status(200).json({ cancelledAtPeriodEnd: true, status: result.status });
  } catch (error) {
    console.error("Cancel paper subscription:", error.message);
    return res.status(500).json({ error: "Unable to schedule cancellation" });
  }
};
