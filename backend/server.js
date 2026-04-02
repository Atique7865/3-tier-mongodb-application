require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Import routes
const scoreRoutes = require("./routes/scores");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/clickgame";

// ─── Middleware ───────────────────────────────────────────────────────────────

// Enable CORS for all origins (restrict in production)
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────

// All score-related routes are prefixed with /api
app.use("/api", scoreRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Backend is running" });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// ─── Database Connection & Server Start ───────────────────────────────────────

const startServer = async () => {
  try {
    // Connect to MongoDB using Mongoose
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB at:", MONGO_URI);

    // Start listening only after DB is connected
    app.listen(PORT, () => {
      console.log(`🚀 Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error.message);
    process.exit(1); // Exit process if DB connection fails
  }
};

startServer();
