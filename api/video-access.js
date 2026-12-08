module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  return res.status(403).json({ error: "Video Course requires a verified paid order. कृपया Video Course खरीदें।" });
};
