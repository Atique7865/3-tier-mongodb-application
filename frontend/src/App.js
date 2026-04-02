import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";

// Base URL for backend API - uses env variable in production, fallback for dev
const API_BASE = process.env.REACT_APP_API_URL || "/api";

function App() {
  // ─── State ──────────────────────────────────────────────────────────────────
  const [username, setUsername] = useState("");
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); // 30-second game timer
  const [gameOver, setGameOver] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitting, setSubmitting] = useState(false);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);

  // ─── Fetch Leaderboard ───────────────────────────────────────────────────────
  const fetchLeaderboard = useCallback(async () => {
    setLoadingBoard(true);
    try {
      const response = await axios.get(`${API_BASE}/leaderboard`);
      setLeaderboard(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
      showMessage("Failed to load leaderboard. Is the backend running?", "danger");
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  // Fetch leaderboard on component mount
  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // ─── Game Timer ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    if (timeLeft === 0) {
      // Time's up — end the game
      setGameStarted(false);
      setGameOver(true);
      return;
    }

    // Countdown tick every 1 second
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer); // Cleanup on unmount / re-render
  }, [gameStarted, timeLeft, gameOver]);

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  const showMessage = (text, type = "info") => {
    setMessage({ text, type });
    // Auto-clear message after 4 seconds
    setTimeout(() => setMessage({ text: "", type: "" }), 4000);
  };

  // ─── Handlers ────────────────────────────────────────────────────────────────

  /** Start a new game session */
  const handleStartGame = () => {
    if (!username.trim()) {
      showMessage("Please enter your username before starting!", "warning");
      return;
    }
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setGameStarted(true);
    setScoreSubmitted(false);
    setMessage({ text: "", type: "" });
  };

  /** Increment score on each click */
  const handleClick = () => {
    if (gameStarted && !gameOver) {
      setScore((s) => s + 1);
    }
  };

  /** Submit the final score to the backend */
  const handleSubmitScore = async () => {
    if (!username.trim()) {
      showMessage("Username is required to submit your score.", "warning");
      return;
    }
    if (score === 0) {
      showMessage("Your score is 0 — play the game first!", "warning");
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(`${API_BASE}/submit-score`, {
        username: username.trim(),
        score,
      });

      if (response.data.success) {
        showMessage(`🎉 Score of ${score} submitted for ${username}!`, "success");
        setScoreSubmitted(true);
        // Refresh leaderboard to show the new score
        await fetchLeaderboard();
      }
    } catch (error) {
      const errMsg =
        error.response?.data?.message || "Failed to submit score. Try again.";
      showMessage(errMsg, "danger");
    } finally {
      setSubmitting(false);
    }
  };

  /** Reset everything for a new round */
  const handleReset = () => {
    setScore(0);
    setTimeLeft(30);
    setGameStarted(false);
    setGameOver(false);
    setScoreSubmitted(false);
    setMessage({ text: "", type: "" });
  };

  // ─── Computed UI values ──────────────────────────────────────────────────────

  // Timer colour changes as time runs out
  const timerClass =
    timeLeft > 10 ? "text-success" : timeLeft > 5 ? "text-warning" : "text-danger";

  // Medal emojis for top-3 leaderboard positions
  const getMedal = (index) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return index + 1;
  };

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="app-wrapper">
      {/* ── Header ── */}
      <header className="game-header">
        <div className="container text-center py-4">
          <h1 className="display-4 fw-bold text-white mb-1">
            🎮 Click Score Game
          </h1>
          <p className="lead text-white-50">
            Click as fast as you can in 30 seconds!
          </p>
        </div>
      </header>

      <main className="container py-4">
        {/* ── Alert Message ── */}
        {message.text && (
          <div
            className={`alert alert-${message.type} alert-dismissible fade show`}
            role="alert"
          >
            {message.text}
            <button
              type="button"
              className="btn-close"
              onClick={() => setMessage({ text: "", type: "" })}
            />
          </div>
        )}

        <div className="row g-4">
          {/* ── Left Column: Game Panel ── */}
          <div className="col-lg-6">
            <div className="card shadow-lg border-0 h-100">
              <div className="card-body p-4">
                <h4 className="card-title fw-bold mb-3">
                  <i className="bi bi-controller me-2 text-primary"></i>Game
                  Panel
                </h4>

                {/* Username Input */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    👤 Your Username
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="Enter your name..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={gameStarted}
                    maxLength={50}
                  />
                </div>

                {/* Score & Timer Display */}
                <div className="score-display text-center my-4">
                  <div className="row">
                    <div className="col-6">
                      <div className="stat-box bg-primary bg-gradient text-white rounded-3 p-3">
                        <div className="stat-label">SCORE</div>
                        <div className="stat-value">{score}</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="stat-box bg-dark text-white rounded-3 p-3">
                        <div className="stat-label">TIME LEFT</div>
                        <div className={`stat-value ${timerClass}`}>
                          {timeLeft}s
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Game Over Banner */}
                {gameOver && (
                  <div className="alert alert-info text-center fw-bold fs-5">
                    ⏰ Time's Up! Final Score:{" "}
                    <span className="text-primary">{score}</span>
                  </div>
                )}

                {/* ── Click Button ── */}
                {gameStarted && !gameOver && (
                  <div className="text-center mb-3">
                    <button
                      className="btn btn-click btn-lg w-100 py-4 fs-3"
                      onClick={handleClick}
                    >
                      👆 CLICK ME!
                    </button>
                  </div>
                )}

                {/* ── Control Buttons ── */}
                <div className="d-grid gap-2">
                  {!gameStarted && !gameOver && (
                    <button
                      className="btn btn-success btn-lg"
                      onClick={handleStartGame}
                    >
                      ▶ Start Game
                    </button>
                  )}

                  {gameOver && !scoreSubmitted && (
                    <button
                      className="btn btn-warning btn-lg"
                      onClick={handleSubmitScore}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Submitting...
                        </>
                      ) : (
                        "📤 Submit Score"
                      )}
                    </button>
                  )}

                  {(gameOver || scoreSubmitted) && (
                    <button className="btn btn-outline-primary btn-lg" onClick={handleReset}>
                      🔄 Play Again
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Leaderboard ── */}
          <div className="col-lg-6">
            <div className="card shadow-lg border-0 h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="card-title fw-bold mb-0">
                    <i className="bi bi-trophy-fill me-2 text-warning"></i>
                    Leaderboard
                  </h4>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={fetchLeaderboard}
                    disabled={loadingBoard}
                    title="Refresh leaderboard"
                  >
                    <i className="bi bi-arrow-clockwise"></i>
                  </button>
                </div>

                {loadingBoard ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status" />
                    <p className="mt-2 text-muted">Loading scores...</p>
                  </div>
                ) : leaderboard.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    <i className="bi bi-emoji-neutral fs-1 d-block mb-2"></i>
                    No scores yet. Be the first!
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover table-striped align-middle">
                      <thead className="table-dark">
                        <tr>
                          <th>#</th>
                          <th>Player</th>
                          <th className="text-end">Score</th>
                          <th className="text-end">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaderboard.map((entry, index) => (
                          <tr
                            key={entry._id}
                            className={index < 3 ? "table-warning" : ""}
                          >
                            <td className="fw-bold">{getMedal(index)}</td>
                            <td>
                              <span className="fw-semibold">
                                {entry.username}
                              </span>
                            </td>
                            <td className="text-end">
                              <span className="badge bg-primary fs-6">
                                {entry.score}
                              </span>
                            </td>
                            <td className="text-end text-muted small">
                              {new Date(entry.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="text-center text-muted py-4 mt-4">
        <small>
          🏗️ Built with React · Node.js · Express · MongoDB &nbsp;|&nbsp; 3-Tier
          Architecture
        </small>
      </footer>
    </div>
  );
}

export default App;
