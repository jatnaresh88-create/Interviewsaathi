const https = require("https");

function razorpayRequest(keyId, keySecret, payload) {
  return new Promise((resolve, reject) => {
    const body = Buffer.from(JSON.stringify(payload));
    const req = https.request({
      hostname: "api.razorpay.com",
      path: "/v1/payment_links",
      method: "POST",
      auth: keyId + ":" + keySecret,
      headers: { "Content-Type": "application/json", "Content-Length": body.length }
    }, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        let parsed = {};
        try { parsed = JSON.parse(data); } catch (_) {}
        if (res.statusCode < 200 || res.statusCode >= 300) {
          const error = new Error((parsed.error && parsed.error.description) || "Razorpay could not create the ₹5 trial payment link");
          error.statusCode = res.statusCode;
          return reject(error);
        }
        resolve(parsed);
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).send("Method not allowed");
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return res.status(503).send("Razorpay is not configured on the Vercel server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, then redeploy.");
  try {
    const link = await razorpayRequest(keyId, keySecret, {
      amount: 500,
      currency: "INR",
      accept_partial: false,
      description: "ADDA225 — ₹5 one-day trial test",
      reference_id: "a225_trial_test_" + Date.now(),
      expire_by: Math.floor(Date.now() / 1000) + 86400,
      notes: { product: "ADDA225", plan: "india-trial", access_days: "1", test_link: "true" },
      callback_url: "https://jatnaresh88-create.github.io/Interviewsaathi/",
      callback_method: "get"
    });
    if (!link.short_url) return res.status(502).send("Razorpay created no payment URL. Please check the Razorpay account.");
    return res.redirect(302, link.short_url);
  } catch (error) {
    console.error("Trial payment link creation failed:", error.message);
    return res.status(error.statusCode || 502).send("Razorpay link creation failed: " + error.message);
  }
};
