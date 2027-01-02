import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, isLoggedIn } from "../api";
import { recordLearningActivity } from "../utils/Streak";

function Session() {
  const { id } = useParams();

  const [session, setSession] = useState(null);
  const [partner, setPartner] = useState("");
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [notesText, setNotesText] = useState("");
  const [notesMsg, setNotesMsg] = useState("");

  const [quiz, setQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizError, setQuizError] = useState("");
  const [quizLoading, setQuizLoading] = useState(false);

  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");

  const JSON_HEADERS = { "Content-Type": "application/json" };

  const isTeacher = me && session && session.teacher === me.id;
  const isLearner = me && session && session.learner === me.id;

  const myReview = me
    ? reviews.find((review) => review.reviewer === me.id)
    : null;

  // Load session reviews
  const loadReviews = async (sessionId) => {
    try {
      const res = await apiFetch(
        `/matches/reviews/?session=${sessionId}`
      );

      if (!res.ok) return;

      const data = await res.json();
      setReviews(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.warn("Could not load reviews:", err);
    }
  };

  // Load session, partner and current user
  useEffect(() => {
    if (!isLoggedIn()) {
      setLoading(false);
      setError("Please log in to view your session.");
      return;
    }

    let cancelled = false;

    const loadSession = async () => {
      try {
        const sessionRes = await apiFetch(
          id ? `/matches/sessions/${id}/` : "/matches/sessions/"
        );

        if (!sessionRes.ok) {
          throw new Error("Could not load your session.");
        }

        const sessionData = await sessionRes.json();

        let selectedSession = sessionData;

        if (!id) {
          const list = Array.isArray(sessionData)
            ? sessionData
            : sessionData.results || [];

          selectedSession =
            list.find((item) => item.status === "scheduled") || null;
        }

        if (!selectedSession) {
          if (!cancelled) setSession(null);
          return;
        }

        const [matchRes, meRes] = await Promise.all([
          apiFetch(`/matches/matches/${selectedSession.match}/`),
          apiFetch("/auth/me/"),
        ]);

        let partnerName = "";
        let currentUser = null;

        if (meRes.ok) {
          currentUser = await meRes.json();
        }

        if (matchRes.ok && currentUser && currentUser.username) {
          const match = await matchRes.json();

          partnerName =
            match.user1_username === currentUser.username
              ? match.user2_username
              : match.user1_username;
        }

        if (!cancelled) {
          setMe(currentUser);
          setSession(selectedSession);
          setPartner(partnerName);
          setNotesText(selectedSession.notes || "");
          await loadReviews(selectedSession.id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadSession();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Save teacher notes
  const saveNotes = async () => {
    if (!session) return;

    setNotesMsg("");

    try {
      const res = await apiFetch(
        `/matches/sessions/${session.id}/`,
        {
          method: "PATCH",
          headers: JSON_HEADERS,
          body: JSON.stringify({ notes: notesText }),
        }
      );

      if (!res.ok) {
        setNotesMsg("Could not save notes.");
        return;
      }

      const updatedSession = await res.json();
      setSession(updatedSession);
      setNotesMsg("Notes saved.");
    } catch {
      setNotesMsg("Could not reach the server.");
    }
  };

  // Start learning quiz
  const startQuiz = async () => {
    if (!session) return;

    setQuizError("");
    setQuizResult(null);
    setQuizAnswers({});
    setQuizLoading(true);

    try {
      const res = await apiFetch(
        `/mentor/session-quiz/${session.id}/start/`,
        { method: "POST" }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setQuizError(data.detail || "Could not start the quiz.");
        return;
      }

      setQuiz(data.questions || []);
    } catch {
      setQuizError("Could not reach the server.");
    } finally {
      setQuizLoading(false);
    }
  };

  // Submit learning quiz
  const submitQuiz = async () => {
    if (!quiz || quiz.some((_, index) => !quizAnswers[index])) {
      setQuizError("Please answer every question.");
      return;
    }

    setQuizError("");

    try {
      const res = await apiFetch(
        `/mentor/session-quiz/${session.id}/submit/`,
        {
          method: "POST",
          headers: JSON_HEADERS,
          body: JSON.stringify({
            answers: quiz.map((_, index) => quizAnswers[index]),
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setQuizError(data.detail || "Could not submit the quiz.");
        return;
      }

      setQuizResult(data);
      setQuiz(null);

      setSession((previous) => ({
        ...previous,
        learning_confirmed: data.passed,
      }));

      // Count learning activity only after the learner passes the quiz.
      if (data.passed) {
        recordLearningActivity();
      }
    } catch {
      setQuizError("Could not reach the server.");
    }
  };

  // Mark session completed. This does not add learning progress.
  const markCompleted = async () => {
    if (!session) return;

    try {
      const res = await apiFetch(
        `/matches/sessions/${session.id}/`,
        {
          method: "PATCH",
          headers: JSON_HEADERS,
          body: JSON.stringify({ status: "completed" }),
        }
      );

      if (!res.ok) {
        setError("Could not update the session status.");
        return;
      }

      const updatedSession = await res.json();
      setSession(updatedSession);
    } catch {
      setError("Could not reach the server.");
    }
  };

  // Submit rating and review
  const submitReview = async (event) => {
    event.preventDefault();
    setReviewError("");

    if (rating === 0) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (!reviewText.trim()) {
      setReviewError("Please write your feedback.");
      return;
    }

    try {
      const res = await apiFetch("/matches/reviews/", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({
          session: session.id,
          rating,
          feedback: reviewText.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));

        setReviewError(
          data.non_field_errors?.[0] ||
          data.detail ||
          "Could not submit review."
        );
        return;
      }

      setRating(0);
      setReviewText("");
      await loadReviews(session.id);
    } catch {
      setReviewError("Could not reach the server.");
    }
  };

  // Format session date and time
  const when = session ? new Date(session.scheduled_time) : null;

  const dateText =
    when && !Number.isNaN(when.getTime())
      ? when.toLocaleDateString(undefined, {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";

  const timeText =
    when && !Number.isNaN(when.getTime())
      ? when.toLocaleTimeString(undefined, {
          hour: "numeric",
          minute: "2-digit",
        })
      : "";

  const statusText = session?.status
    ? session.status.charAt(0).toUpperCase() +
      session.status.slice(1)
    : "";
      return (
    <div className="session-page">
      <section className="session-hero">
        <div className="session-hero-content">
          <p className="section-label">TRUEQUE LEARNING SESSION</p>

          <h1>
            Learn Together.
            <br />
            <span>Grow Together.</span>
          </h1>

          <p>
            Connect with your skill partner and exchange knowledge
            through a structured TRUEQUE learning session.
          </p>

          <div className="session-actions">
            <Link to="/chat" className="session-whiteboard-button">
              💬 Chat
            </Link>

            <Link to="/whiteboard" className="session-whiteboard-button">
              ✎ Whiteboard
            </Link>
          </div>
        </div>
      </section>

      <section className="session-section">
        <div className="session-layout">
          <div className="session-main-card">
            {loading && <p>Loading your session...</p>}

            {!loading && error && (
              <p className="auth-error">{error}</p>
            )}

            {!loading && !error && !session && (
              <div>
                <p className="section-label">NO UPCOMING SESSION</p>
                <h2>You have no scheduled sessions yet.</h2>
                <p>Find a skill partner to book your first one.</p>

                <Link to="/matching" className="session-whiteboard-button">
                  Find a Match →
                </Link>
              </div>
            )}

            {!loading && !error && session && (
              <>
                <div className="session-header">
                  <div>
                    <p className="section-label">LEARNING SESSION</p>
                    <h2>
                      {partner
                        ? `Session with ${partner}`
                        : "Skill Exchange Session"}
                    </h2>
                  </div>

                  <span className="session-status">{statusText}</span>
                </div>

                <div className="session-partner">
                  <div className="session-avatar">
                    {partner ? partner.charAt(0).toUpperCase() : "?"}
                  </div>

                  <div>
                    <p className="partner-label">YOUR SKILL PARTNER</p>
                    <h3>{partner || "Your partner"}</h3>
                  </div>
                </div>

                <div className="session-details">
                  <div className="session-detail">
                    <span>DATE</span>
                    <strong>{dateText || "Not available"}</strong>
                  </div>

                  <div className="session-detail">
                    <span>TIME</span>
                    <strong>{timeText || "Not available"}</strong>
                  </div>

                  <div className="session-detail">
                    <span>SESSION TYPE</span>
                    <strong>Skill Exchange</strong>
                  </div>

                  <div className="session-detail">
                    <span>STATUS</span>
                    <strong>{statusText}</strong>
                  </div>
                </div>

                {session.notes && (
                  <div className="session-topic">
                    <p className="section-label">SESSION NOTES</p>
                    <p>{session.notes}</p>
                  </div>
                )}

                <div className="session-actions">
                  {session.video_call_url && (
                    <a
                      href={session.video_call_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="session-start-button"
                    >
                      Join Video Call →
                    </a>
                  )}

                  <Link
                    to="/whiteboard"
                    className="session-whiteboard-button"
                  >
                    Open Whiteboard →
                  </Link>
                </div>

                {isTeacher && (
                  <div className="session-topic">
                    <p className="section-label">WHAT DID YOU TEACH?</p>

                    <textarea
                      rows="4"
                      value={notesText}
                      onChange={(event) => setNotesText(event.target.value)}
                      placeholder="Write the topics you covered."
                      style={{ width: "100%" }}
                    />

                    <button
                      type="button"
                      className="review-submit-button"
                      onClick={saveNotes}
                    >
                      Save Notes
                    </button>

                    {notesMsg && <p>{notesMsg}</p>}
                  </div>
                )}

                {isLearner && session.status === "completed" && (
                  <div className="trueque-review-section">
                    <p className="section-label">CONFIRM YOUR LEARNING</p>
                    <h2>Session Quiz</h2>

                    {session.learning_confirmed && !quiz && (
                      <p>
                        ✓ Learning confirmed. The skill is added to
                        your profile.
                      </p>
                    )}

                    {!quiz && !session.learning_confirmed && (
                      <button
                        type="button"
                        className="review-submit-button"
                        onClick={startQuiz}
                        disabled={quizLoading}
                      >
                        {quizLoading
                          ? "Preparing quiz..."
                          : "Take Learning Quiz →"}
                      </button>
                    )}

                    {quizResult && (
                      <p>
                        Score: {quizResult.score}% —{" "}
                        {quizResult.passed
                          ? "Passed! 🎉"
                          : "Not passed. You can try again."}
                      </p>
                    )}

                    {quiz && (
                      <div>
                        {quiz.map((question, index) => (
                          <div
                            key={question.id}
                            style={{ marginBottom: "18px" }}
                          >
                            <strong>
                              {index + 1}. {question.text}
                            </strong>

                            {Object.entries(question.options || {}).map(
                              ([letter, optionText]) => (
                                <label
                                  key={letter}
                                  style={{
                                    display: "block",
                                    margin: "6px 0",
                                  }}
                                >
                                  <input
                                    type="radio"
                                    name={`question-${index}`}
                                    checked={quizAnswers[index] === letter}
                                    onChange={() =>
                                      setQuizAnswers((previous) => ({
                                        ...previous,
                                        [index]: letter,
                                      }))
                                    }
                                  />{" "}
                                  {letter}. {optionText}
                                </label>
                              )
                            )}
                          </div>
                        ))}

                        <button
                          type="button"
                          className="review-submit-button"
                          onClick={submitQuiz}
                        >
                          Submit Quiz →
                        </button>
                      </div>
                    )}

                    {quizError && (
                      <p className="auth-error">{quizError}</p>
                    )}
                  </div>
                )}

                <div className="trueque-review-section">
                  {session.status !== "completed" ? (
                    <>
                      <p className="section-label">AFTER YOUR SESSION</p>
                      <h2>Finished learning?</h2>

                      <p>
                        Mark the session as completed after the actual
                        learning session has finished.
                      </p>

                      <button
                        type="button"
                        className="review-submit-button"
                        onClick={markCompleted}
                      >
                        Mark Session Completed
                      </button>
                    </>
                  ) : myReview ? (
                    <>
                      <p className="section-label">THANK YOU</p>
                      <h2>You have reviewed this session</h2>
                    </>
                  ) : (
                    <>
                      <p className="section-label">SHARE YOUR EXPERIENCE</p>
                      <h2>Rate Your Learning Session</h2>

                      <form onSubmit={submitReview}>
                        <label className="review-form-label">
                          Your Rating
                        </label>

                        <div className="review-stars">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className={
                                rating >= star ? "active-star" : ""
                              }
                              aria-label={`${star} star rating`}
                            >
                              ★
                            </button>
                          ))}
                        </div>

                        <p className="selected-rating">
                          {rating > 0
                            ? `${rating} out of 5 stars`
                            : "Select your rating"}
                        </p>

                        <label className="review-form-label">
                          Write Your Feedback
                        </label>

                        <textarea
                          value={reviewText}
                          onChange={(event) =>
                            setReviewText(event.target.value)
                          }
                          placeholder="Share your learning experience..."
                          rows="4"
                        />

                        {reviewError && (
                          <p className="auth-error">{reviewError}</p>
                        )}

                        <button
                          type="submit"
                          className="review-submit-button"
                        >
                          Submit Review →
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="trueque-reviews-display">
            <p className="section-label">SESSION FEEDBACK</p>
            <h2>Reviews for this session</h2>

            {reviews.length > 0 ? (
              reviews.map((item) => (
                <div className="trueque-review-card" key={item.id}>
                  <div className="review-card-header">
                    <h3>{item.reviewer_username}</h3>

                    <span className="review-date">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <div className="review-card-stars">
                    {"★".repeat(item.rating || 0)}
                    {"☆".repeat(5 - (item.rating || 0))}
                  </div>

                  {item.feedback && <p>{item.feedback}</p>}
                </div>
              ))
            ) : (
              <p>No reviews for this session yet.</p>
            )}
          </div>

          <aside className="session-sidebar">
            <div className="session-side-card">
              <p className="section-label">SESSION GUIDE</p>
              <h2>How It Works</h2>

              <div className="session-step">
                <span>01</span>
                <div>
                  <h3>Connect</h3>
                  <p>Meet your skill exchange partner.</p>
                </div>
              </div>

              <div className="session-step">
                <span>02</span>
                <div>
                  <h3>Learn & Teach</h3>
                  <p>Share knowledge and practice together.</p>
                </div>
              </div>

              <div className="session-step">
                <span>03</span>
                <div>
                  <h3>Review</h3>
                  <p>Give feedback after completing the session.</p>
                </div>
              </div>
            </div>

            <div className="session-side-card session-review-card">
              <div className="review-icon">★</div>
              <h3>After Your Session</h3>

              <p>
                Complete a quick review and share your experience
                with your partner.
              </p>

              <Link to="/profile">View Profile →</Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default Session;