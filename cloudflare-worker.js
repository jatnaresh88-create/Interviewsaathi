const ALLOWED_ORIGINS = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app",
  "https://interviewsaathi.jatnaresh88.workers.dev",
  "https://adda225.jatnaresh88.workers.dev"
]);

function json(data, status = 200, origin = "") {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
  // The payment API does not use cookies; allow the hosted site and Android WebView
  // to call it even when the app origin changes between GitHub Pages and WebView.
  if (origin && (origin === "null" || /^https:\/\//i.test(origin))) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromBase64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

async function razorpayRequest(env, path, method = "GET", body) {
  const credentials = btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET);
  const response = await fetch("https://api.razorpay.com/v1" + path, {
    method,
    headers: {
      "Authorization": "Basic " + credentials,
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error?.description || data.error?.reason || "Razorpay API request failed");
  }
  return data;
}

async function createOrder(request, env, origin, country) {
  if (country !== "IN") return json({ error: "₹5 Trial और ₹149 Premium केवल भारत में उपलब्ध हैं।" }, 403, origin);
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return json({ error: "Cloudflare Worker में RAZORPAY_KEY_ID और RAZORPAY_KEY_SECRET सेट नहीं हैं।" }, 500, origin);
  }
  const body = await request.json().catch(() => ({}));
  const plans = {
    trial: { amount: 500, days: 1, label: "india-trial" },
    premium_monthly: { amount: 14900, days: 30, label: "india-premium-30-days" }
  };
  const plan = plans[body.plan];
  if (!plan) return json({ error: "Invalid payment plan" }, 400, origin);

  try {
    const order = await razorpayRequest(env, "/orders", "POST", {
      amount: plan.amount,
      currency: "INR",
      receipt: "adda225_" + body.plan + "_" + Date.now(),
      notes: { plan: plan.label, country: "IN", access_days: String(plan.days), product: "ADDA225" }
    });
    return json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: env.RAZORPAY_KEY_ID,
      plan: plan.label,
      accessDays: plan.days
    }, 200, origin);
  } catch (error) {
    return json({ error: "Razorpay order नहीं बन पाया: " + error.message }, 502, origin);
  }
}

async function verifyPayment(request, env, origin, country) {
  if (country !== "IN") return json({ verified: false, error: "भारत से भुगतान सत्यापित नहीं हो पाया।" }, 403, origin);
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return json({ verified: false, error: "Payment gateway is not configured" }, 500, origin);
  }
  const body = await request.json().catch(() => ({}));
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return json({ verified: false, error: "Missing payment details" }, 400, origin);
  }

  try {
    const signatureKey = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(env.RAZORPAY_KEY_SECRET),
      { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
    );
    const signatureHex = String(razorpay_signature);
    if (!/^[0-9a-f]{64}$/i.test(signatureHex)) {
      return json({ verified: false, error: "Invalid Razorpay signature format" }, 400, origin);
    }
    const signatureBytes = Uint8Array.from(
      signatureHex.match(/.{2}/g),
      byte => parseInt(byte, 16)
    );
    const signatureValid = await crypto.subtle.verify(
      "HMAC", signatureKey, signatureBytes,
      new TextEncoder().encode(razorpay_order_id + "|" + razorpay_payment_id)
    );
    if (!signatureValid) return json({ verified: false, error: "Payment signature verification failed" }, 400, origin);

    const [order, payment] = await Promise.all([
      razorpayRequest(env, "/orders/" + encodeURIComponent(razorpay_order_id)),
      razorpayRequest(env, "/payments/" + encodeURIComponent(razorpay_payment_id))
    ]);
    const planMap = {
      "india-trial": { amount: 500, days: 1, access: "trial" },
      "india-premium-30-days": { amount: 14900, days: 30, access: "premium" }
    };
    const plan = planMap[order.notes?.plan];
    if (!plan || order.amount !== plan.amount || order.currency !== "INR" ||
        order.notes?.country !== "IN" || payment.order_id !== order.id ||
        payment.amount !== order.amount || payment.currency !== "INR" ||
        payment.status !== "captured" || country !== "IN") {
      return json({ verified: false, error: "Payment amount, country or capture status could not be confirmed" }, 400, origin);
    }

    const payload = base64url(new TextEncoder().encode(JSON.stringify({
      access: "premium",
      plan: plan.access,
      paymentId: payment.id,
      country: "IN",
      exp: Math.floor(Date.now() / 1000) + plan.days * 86400
    })));
    const accessToken = payload + "." + base64url(await hmac(env.RAZORPAY_KEY_SECRET, payload));
    return json({
      verified: true,
      access: plan.access,
      plan: order.notes.plan,
      paymentId: payment.id,
      accessToken
    }, 200, origin);
  } catch (error) {
    return json({ verified: false, error: "Payment verification failed: " + error.message }, 502, origin);
  }
}

async function checkAccess(request, env, origin) {
  if (!env.RAZORPAY_KEY_SECRET) return json({ active: false, error: "Payment access is not configured" }, 500, origin);
  const body = await request.json().catch(() => ({}));
  const token = String(body.token || "");
  const parts = token.split(".");
  if (parts.length !== 2) return json({ active: false, error: "Invalid access token" }, 401, origin);
  try {
    const expected = base64url(await hmac(env.RAZORPAY_KEY_SECRET, parts[0]));
    if (expected !== parts[1]) return json({ active: false, error: "Invalid access token signature" }, 401, origin);
    const payload = JSON.parse(new TextDecoder().decode(fromBase64url(parts[0])));
    const now = Math.floor(Date.now() / 1000);
    if (payload.access !== "premium" || !["trial", "premium"].includes(payload.plan) ||
        payload.country !== "IN" || !payload.paymentId || !Number.isFinite(payload.exp) || payload.exp <= now) {
      return json({ active: false, error: "Trial or premium access has expired" }, 403, origin);
    }
    return json({
      active: true,
      plan: payload.plan,
      downloadAllowed: payload.plan === "premium",
      expiresAt: new Date(payload.exp * 1000).toISOString(),
      paymentId: payload.paymentId
    }, 200, origin);
  } catch {
    return json({ active: false, error: "Malformed access token" }, 400, origin);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const country = (request.cf?.country || request.headers.get("CF-IPCountry") || "").toUpperCase();

    if (request.method === "OPTIONS") {
      const headers = new Headers({
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      });
      if (origin && (origin === "null" || /^https:\/\//i.test(origin))) {
        headers.set("Access-Control-Allow-Origin", origin);
        headers.set("Vary", "Origin");
      }
      return new Response(null, { status: 204, headers });
    }
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health" || url.pathname === "/api/health")) {
      const configured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
      return json({ status: "online", service: "InterviewSaathi Razorpay", paymentConfigured: configured, country }, 200, origin);
    }
    // Accept both direct Worker routes and the /api/* paths used by the website.
    const routePath = url.pathname.replace(/^\/api(?=\/)/, "");
    if (request.method === "POST" && routePath === "/create-order") return createOrder(request, env, origin, country);
    if (request.method === "POST" && routePath === "/verify-payment") return verifyPayment(request, env, origin, country);
    if (request.method === "POST" && routePath === "/check-access") return checkAccess(request, env, origin);
    return json({ error: "Route not found" }, 404, origin);
  }
};
