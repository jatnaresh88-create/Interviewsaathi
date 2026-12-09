// Legacy ₹5 trial payment-link route disabled for ADDA225 free launch.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(410).json({ disabled: true, error: "₹5 trial payments are disabled." });
};
