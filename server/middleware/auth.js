const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "portfolio_super_secret_jwt_key_2026";

module.exports = (req, res, next) => {
  // Get token from header
  const authHeader = req.header("Authorization");
  let token = null;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  }

  // Fallback: Check cookies or query string if necessary
  if (!token && req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, error: "Access denied. No authentication token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ success: false, error: "Invalid or expired token. Please log in again." });
  }
};
