module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "https://jatnaresh88-create.github.io");
  res.setHeader("Vary", "Origin");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon) return res.status(503).json({ error: "Supabase public configuration is not set" });
  return res.status(200).json({ supabaseUrl: url, supabaseAnonKey: anon });
};
