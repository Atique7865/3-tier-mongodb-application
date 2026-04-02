const mongoose = require("mongoose");

/**
 * Score Schema - represents a player's submitted score
 * Fields:
 *   username - the player's name
 *   score    - the numeric score achieved
 *   createdAt - auto-set timestamp when the record is saved
 */
const scoreSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "Username is required"],
    trim: true,
    maxlength: [50, "Username cannot exceed 50 characters"],
  },
  score: {
    type: Number,
    required: [true, "Score is required"],
    min: [0, "Score cannot be negative"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Score", scoreSchema);
