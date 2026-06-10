const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const authMiddleware = require("../middleware/auth");

const JWT_SECRET = process.env.JWT_SECRET || "portfolio_super_secret_jwt_key_2026";

// Help log activity
async function logActivity(action, details) {
  try {
    const timestamp = new Date().toLocaleString();
    await db.run("INSERT INTO activity_logs (action, details, timestamp) VALUES (?, ?, ?)", [
      action,
      details,
      timestamp
    ]);
  } catch (err) {
    console.error("Failed to write log activity:", err);
  }
}

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: "Please enter both username and password." });
  }

  try {
    const user = await db.get("SELECT * FROM users WHERE username = ?", [username]);

    if (!user) {
      await logActivity("LOGIN_FAILURE", `Attempted username: ${username} (User not found)`);
      return res.status(401).json({ success: false, error: "Invalid administrative credentials." });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      await logActivity("LOGIN_FAILURE", `Attempted username: ${username} (Incorrect password)`);
      return res.status(401).json({ success: false, error: "Invalid administrative credentials." });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    await logActivity("LOGIN_SUCCESS", `User ${username} logged in successfully.`);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (err) {
    console.error("Login API error:", err);
    res.status(500).json({ success: false, error: "Database error during authentication flow." });
  }
});

// POST /api/auth/logout
router.post("/logout", async (req, res) => {
  // Since JWT is stateless, the client simply forgets the token. We can log the event.
  const authHeader = req.header("Authorization");
  let username = "Unknown";
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, JWT_SECRET);
      username = decoded.username;
    } catch (_) {}
  }

  await logActivity("LOGOUT", `User ${username} logged out.`);
  res.json({ success: true, message: "Logged out successfully." });
});

// GET /api/auth/me (Protected check)
router.get("/me", authMiddleware, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      username: req.user.username
    }
  });
});

module.exports = router;
