// Shared catch-all entry point: keeps all public /api/* routes in one Hobby-plan function.
module.exports.config = { api: { bodyParser: false } };

const handlers = {
  "ai-chat": require("../serverless/ai-chat.js"),
  "cancel-paper-subscription": require("../serverless/cancel-paper-subscription.js"),
  "check-access": require("../serverless/check-access.js"),
  "create-order": require("../serverless/create-order.js"),
  "create-paper-subscription": require("../serverless/create-paper-subscription.js"),
  "health": require("../serverless/health.js"),
  "public-config": require("../serverless/public-config.js"),
  "razorpay-paper-webhook": require("../serverless/razorpay-paper-webhook.js"),
  "send-job-alerts": require("../serverless/send-job-alerts.js"),
  "subscribe-job-alerts": require("../serverless/subscribe-job-alerts.js"),
  "trial-payment-link": require("../serverless/trial-payment-link.js"),
  "verify-course-token": require("../serverless/verify-course-token.js"),
  "verify-payment": require("../serverless/verify-payment.js"),
  "video-access": require("../serverless/video-access.js"),
  "video-stream": require("../serverless/video-stream.js")
};

async function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body);
  if (req.body && typeof req.body === "object") return Buffer.from(JSON.stringify(req.body));
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

module.exports = async function handler(req, res) {
  const parsed = new URL(req.url || "/", "http://localhost");
  const match = parsed.pathname.match(/^\\/api\\/([^/]+)\\/?$/);
  const route = match ? match[1] : "";
  const target = handlers[route];
  if (!target) return res.status(404).json({ error: "API route not found" });

  const raw = await readRawBody(req);
  if (route === "razorpay-paper-webhook") {
    req.body = raw;
  } else if (raw.length) {
    try { req.body = JSON.parse(raw.toString("utf8")); }
    catch (_) { return res.status(400).json({ error: "Invalid JSON request body" }); }
  } else {
    req.body = {};
  }

  req.query = Object.assign({}, Object.fromEntries(parsed.searchParams.entries()), req.query || {});
  return target(req, res);
}
