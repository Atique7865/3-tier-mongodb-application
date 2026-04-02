const express = require("express");
const router = express.Router();
const Score = require("../models/Score");

/**
 * POST /api/submit-score
 * Save a new score to MongoDB
 * Body: { username: string, score: number }
 */
router.post("/submit-score", async (req, res) => {
  try {
    const { username, score } = req.body;

    // Basic validation
    if (!username || username.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Username is required" });
    }
    if (score === undefined || score === null || isNaN(score)) {
      return res
        .status(400)
        .json({ success: false, message: "Valid score is required" });
    }

    // Create and save new score document
    const newScore = new Score({
      username: username.trim(),
      score: Number(score),
    });

    const savedScore = await newScore.save();

    res.status(201).json({
      success: true,
      message: "Score submitted successfully!",
      data: savedScore,
    });
  } catch (error) {
    console.error("Error saving score:", error.message);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
});

/**
 * GET /api/leaderboard
 * Return top 10 scores sorted by score descending
 */
router.get("/leaderboard", async (req, res) => {
  try {
    // Fetch top 10 scores, highest first
    const topScores = await Score.find()
      .sort({ score: -1 })
      .limit(10)
      .select("username score createdAt");

    res.status(200).json({
      success: true,
      data: topScores,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

module.exports = router;
