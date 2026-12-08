const crypto = require("crypto");

function safeEqual(a, b) {
  const x = Buffer.from(String(a || ""));
  const y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

async function supabase(path, method, body, extraHeaders = {}) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new Error("Supabase server credentials are missing");
  return fetch(base.replace(/\/$/, "") + "/rest/v1/" + path, {
    method,
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
      ...extraHeaders
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

module.exports.config = { api: { bodyParser: false } };

async function readRaw(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  const secret = process.env.RAZORPAY_PAPERS_WEBHOOK_SECRET;
  if (!secret || !process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).send("Webhook is not configured");

  const raw = await readRaw(req);
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (!safeEqual(expected, req.headers["x-razorpay-signature"])) return res.status(400).send("Invalid signature");

  try {
    const event = JSON.parse(raw.toString("utf8"));
    const eventId = req.headers["x-razorpay-event-id"];
    if (!eventId || !event.event) return res.status(400).send("Missing event identity");

    const entity = event.payload && event.payload.subscription && event.payload.subscription.entity;
    if (entity) {
      const userId = entity.notes && entity.notes.supabase_user_id;
      if (userId) {
        const activeEvents = ["subscription.activated", "subscription.charged", "subscription.resumed"];
        const inactiveEvents = ["subscription.halted", "subscription.cancelled", "subscription.completed", "subscription.paused"];

        if (activeEvents.includes(event.event)) {
          const end = entity.current_end ? new Date(entity.current_end * 1000).toISOString() : null;
          if (end) {
            const subResult = await supabase("paper_subscriptions?on_conflict=razorpay_subscription_id", "POST", {
              user_id: userId,
              razorpay_subscription_id: entity.id,
              status: entity.status || "active",
              current_period_end: end,
              updated_at: new Date().toISOString()
            });
            if (!subResult.ok) throw new Error("Subscription record update failed");

            const entitlementResult = await supabase("paper_entitlements?on_conflict=user_id", "POST", {
              user_id: userId,
              access_until: end,
              updated_at: new Date().toISOString()
            });
            if (!entitlementResult.ok) throw new Error("Premium entitlement update failed");
          }
        } else if (inactiveEvents.includes(event.event)) {
          const subResult = await supabase("paper_subscriptions?razorpay_subscription_id=eq." + encodeURIComponent(entity.id), "PATCH", {
            status: entity.status || "cancelled",
            updated_at: new Date().toISOString()
          });
          if (!subResult.ok) throw new Error("Subscription status update failed");

          if (["subscription.cancelled", "subscription.completed"].includes(event.event)) {
            const entitlementResult = await supabase("paper_entitlements?user_id=eq." + encodeURIComponent(userId) + "&access_until=gt." + encodeURIComponent(new Date().toISOString()), "PATCH", {
              access_until: new Date().toISOString(),
              updated_at: new Date().toISOString()
            });
            if (!entitlementResult.ok) throw new Error("Premium expiry update failed");
          }
        }
      }
    }

    // Record only after processing. A failed attempt can then be retried safely.
    const record = await supabase("razorpay_webhook_events", "POST",
      { event_id: eventId, event_type: event.event },
      { Prefer: "resolution=ignore-duplicates,return=minimal" });
    if (!record.ok) throw new Error("Could not record webhook event");

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook:", error.message);
    return res.status(500).send("Webhook processing failed");
  }
};
