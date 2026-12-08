const crypto = require("crypto");
const { Readable } = require("stream");

const allowedOrigins = new Set([
  "https://jatnaresh88-create.github.io",
  "https://interviewsaathi-web.vercel.app",
  "https://interviewsaathi.jatnaresh88.workers.dev"
]);

const videos = {
  lesson1: "Lesson_1_-_What_is_Hindi_Wikipedia.webm",
  lesson2: "Lesson_2_-_How_to_write_in_Hindi_Wikipedia.webm",
  lesson3: "Lesson_3_-_How_to_type_in_Hindi_on_Wikipedia.webm",
  lesson4: "Lesson_4_-_Basics_of_editing_Hindi_Wikipedia.webm",
  lesson5: "Lesson_5_-_Adding_external_links_to_Hindi_Wikipedia_articles.webm",
  lesson6: "Lesson_6_-_Inserting_images_into_a_HIndi_Wikipedia_article.webm",
  lesson7: "Lesson_7_-_Adding_references_to_a_Hindi_Wikipedia_article.webm",
  lesson8: "Lesson_8_-_How_to_use_the_talk_pages_on_Hindi_Wikipedia.webm",
  lesson9: "Lesson_9_-_How_to_use_the_history_link_for_a_Hindi_Wikipedia_article.webm",
  lesson10: "Lesson_10_-_Summary_of_all_the_Hindi_Wikipedia_lessons.webm"
};

function setCors(req, res) {
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Range");
  res.setHeader("Access-Control-Expose-Headers", "Accept-Ranges, Content-Length, Content-Range");
}

function validToken(token, secret) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = crypto.createHmac("sha256", secret).update(parts[0]).digest();
  let supplied;
  try { supplied = Buffer.from(parts[1], "base64url"); } catch (_) { return false; }
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return false;
  try {
    const data = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return data.access === "iha-video" && data.paid === true && /^[A-Z]{2}$/.test(data.country) && Number(data.exp) > Math.floor(Date.now() / 1000);
  } catch (_) {
    return false;
  }
}

module.exports = async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (!["GET", "HEAD"].includes(req.method)) return res.status(405).end();

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return res.status(500).json({ error: "Video access is not configured." });
  if (!validToken(req.query.token, secret)) return res.status(403).json({ error: "कृपया पहले Video Course का एक्सेस लें।" });

  const filename = videos[String(req.query.id || "")];
  if (!filename) return res.status(404).json({ error: "Video lesson not found." });

  try {
    const upstreamUrl = "https://commons.wikimedia.org/wiki/Special:Redirect/file/" + encodeURIComponent(filename);
    const headers = { "User-Agent": "ADDA225 Hindi Learning Platform/1.0 (video playback; contact: support@adda225.com)", "Accept": "video/webm,video/*;q=0.9,*/*;q=0.8" };
    if (req.headers.range) headers.Range = req.headers.range;
    const upstream = await fetch(upstreamUrl, { method: req.method, headers, redirect: "follow" });
    if (!upstream.ok && upstream.status !== 206) {
      return res.status(502).json({ error: "Video source is temporarily unavailable." });
    }

    res.statusCode = upstream.status;
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "video/webm");
    res.setHeader("Accept-Ranges", upstream.headers.get("accept-ranges") || "bytes");
    for (const header of ["content-length", "content-range", "last-modified", "etag"]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }
    if (req.method === "HEAD" || !upstream.body) return res.end();
    Readable.fromWeb(upstream.body).on("error", () => res.destroy()).pipe(res);
  } catch (error) {
    console.error("Hindi video stream failed:", error.message);
    if (!res.headersSent) res.status(502).json({ error: "Video stream could not be loaded. Please try again." });
    else res.destroy();
  }
};
