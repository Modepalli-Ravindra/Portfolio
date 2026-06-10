const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true
}));

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploaded Files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Inject DB initialization
const db = require("./config/db");

// Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Routes Middlewares
const authRoutes = require("./routes/authRoutes");
const apiRoutes = require("./routes/apiRoutes");

app.use("/api/auth", authRoutes);
app.use("/api", apiRoutes);

// Health Check API
app.get("/health", (req, res) => {
  res.json({ status: "healthy", database: "connected", timestamp: new Date() });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Express uncaught error:", err);
  res.status(500).json({ success: false, error: err.message || "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`   Portfolio CMS Express Server running on Port ${PORT}`);
  console.log(`   Local Address: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
