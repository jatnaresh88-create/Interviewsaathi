const ALLOWED_ORIGINS = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi-lq17w8zsb-interviewsaathi.vercel.app"
]);
const requestCounts = new Map();

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.has(origin)) return false;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  return true;
}

function rateLimited(req) {
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (!entry || now - entry.start > 60_000) {
    requestCounts.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > 8;
}

module.exports = async function handler(req, res) {
  if (!cors(req, res)) return res.status(403).json({ error: "Origin not allowed" });
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  if (rateLimited(req)) return res.status(429).json({ error: "Too many requests. Please try again in a minute." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI service is not configured yet. Add OPENAI_API_KEY in Vercel Environment Variables." });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const role = String(body.role || "").trim().slice(0, 120);
    const question = String(body.question || "").trim().slice(0, 500);
    const answer = String(body.answer || "").trim().slice(0, 5000);
    const language = body.language === "en" ? "English" : "Hindi";
    if (!role || !question || !answer) return res.status(400).json({ error: "Job role, question and answer are required." });

    const prompt = [
      "You are InterviewSaathi, a practical and encouraging professional interview coach for job candidates in India.",
      "Evaluate the candidate's answer to the exact interview question. Do not invent candidate experience or achievements.",
      "Reply in " + language + ". Use simple, professional language.",
      "Include: (1) Score out of 10 with a brief reason, (2) what was good, (3) what is missing or unclear, (4) a stronger sample answer the candidate can adapt truthfully, (5) one actionable improvement tip.",
      "Be constructive, specific to the job role, and do not guarantee hiring outcomes.",
      "Job role: " + role,
      "Interview question: " + question,
      "Candidate answer: " + answer
    ].join("\n\n");

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-5-mini", input: prompt, max_output_tokens: 650 })
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error:", upstream.status, result.error?.type || "unknown");
      return res.status(upstream.status === 429 ? 429 : 502).json({
        error: upstream.status === 429 ? "AI usage limit or billing limit reached. Please try later." : "AI provider request failed. Check API billing and key configuration."
      });
    }
    const feedback = (result.output || []).flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n").trim();
    if (!feedback) return res.status(502).json({ error: "AI returned an empty response. Please try again." });
    return res.status(200).json({ feedback });
  } catch (error) {
    console.error("InterviewSaathi AI request failed:", error.message);
    return res.status(400).json({ error: "Invalid request. Please check your answer and try again." });
  }
};