import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, isLoggedIn } from "../api";
import { recordLearningActivity } from "../utils/Streak";

function Session() {
  const { id } = useParams();

  const [session, setSession] = useState(null);
  const [partner, setPartner] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // RATING & REVIEWS
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviews, setReviews] = useState([]);
  const [me, setMe] = useState(null);
  const [reviewError, setReviewError] = useState("");

  const JSON_HEADERS = { "Content-Type": "application/json" };

  // TEACHER NOTES
  const [notesText, setNotesText] = useState("");
  const [notesMsg, setNotesMsg] = useState("");

  // LEARNING QUIZ
  const [quiz, setQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizError, setQuizError] = useState("");
  const [quizLoading, setQuizLoading] = useState(false);

  const isTeacher = me && session && session.teacher === me.id;
  const isLearner = me && session && session.learner === me.id;

  // SAVE TEACHER NOTES
  const saveNotes = async () => {
    if (!session) return;

    setNotesMsg("");

    try {
      const res = await apiFetch(`/matches/sessions/${session.id}/`, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ notes: notesText }),
      });

      if (res.ok) {
        setSession(await res.json());
        setNotesMsg("Notes saved.");
      } else {
        setNotesMsg("Could not save notes.");
      }
    } catch {
      setNotesMsg("Could not reach the server.");
    }
  };

  // START LEARNING QUIZ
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
      } else {
        setQuiz(data.questions);
      }
    } catch {
      setQuizError("Could not reach the server.");
    } finally {
      setQuizLoading(false);
    }
  };

  // SUBMIT LEARNING QUIZ
  const submitQuiz = async () => {
    if (!quiz || quiz.some((_, i) => !quizAnswers[i])) {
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
            answers: quiz.map((_, i) => quizAnswers[i]),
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

      // COUNT A LEARNING ACTIVITY ONLY WHEN THE QUIZ IS PASSED
      if (data.passed) {
        recordLearningActivity();
      }
    } catch {
      setQuizError("Could not reach the server.");
    }
  };

  // LOAD REVIEWS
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

  // MARK SESSION COMPLETED
  const markCompleted = async () => {
    if (!session) return;

    try {
      const res = await apiFetch(`/matches/sessions/${session.id}/`, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ status: "completed" }),
      });

      if (res.ok) {
        const updatedSession = await res.json();
        setSession(updatedSession);

        // COUNT A LEARNING ACTIVITY AFTER SUCCESSFUL COMPLETION
        recordLearningActivity();
      }
    } catch (err) {
      console.warn("Could not complete session:", err);
    }
  };

  // SUBMIT REVIEW
  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError("");

    if (rating === 0) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (!reviewText.trim()) {
      setReviewError("Please write your feedback.");
      return;
    }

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
  };

  const myReview = me
    ? reviews.find((r) => r.reviewer === me.id)
    : null;

  // SESSION BOOKING CALENDAR
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [bookings, setBookings] = useState(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem("truequeSessionBookings")
        ) || []
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "truequeSessionBookings",
      JSON.stringify(bookings)
    );
  }, [bookings]);

  // LOAD SESSION, MATCH PARTNER AND CURRENT USER
  useEffect(() => {
    if (!isLoggedIn()) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        let sessionData = null;

        if (id) {
          const res = await apiFetch(`/matches/sessions/${id}/`);

          if (!res.ok) {
            throw new Error("Session not found.");
          }

          sessionData = await res.json();
        } else {
          const res = await apiFetch("/matches/sessions/");

          if (!res.ok) {
            throw new Error("Could not load your sessions.");
          }

          const data = await res.json();
          const list = Array.isArray(data)
            ? data
            : data.results || [];

          sessionData =
            list.find((s) => s.status === "scheduled") || null;
        }

        if (!sessionData) {
          if (!cancelled) setSession(null);
          return;
        }

        const [matchRes, meRes] = await Promise.all([
          apiFetch(`/matches/matches/${sessionData.match}/`),
          apiFetch("/auth/me/"),
        ]);

        let partnerName = "";

        if (matchRes.ok && meRes.ok) {
          const match = await matchRes.json();
          const meData = await meRes.json();

          if (!cancelled) setMe(meData);

          partnerName =
            match.user1_username === meData.username
              ? match.user2_username
              : match.user1_username;
        }

        if (!cancelled) {
          setSession(sessionData);
          setPartner(partnerName);
          setNotesText(sessionData.notes || "");
          loadReviews(sessionData.id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // SESSION DATE AND TIME
  const when = session
    ? new Date(session.scheduled_time)
    : null;

  const dateText = when
    ? when.toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const timeText = when
    ? when.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  const statusText = session
    ? session.status.charAt(0).toUpperCase() +
      session.status.slice(1)
    : "";

  // CALENDAR DATE LOGIC
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  const monthName = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const previousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleDateSelect = (day) => {
    if (!day) return;

    const selected = new Date(year, month, day);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selected < today) return;

    const formattedDate = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");

    setSelectedDate(formattedDate);
    setSelectedTime("");
  };

  return (
    <div className="session-page">

      {/* HERO SECTION */}
      <section className="session-hero">
        <div className="session-hero-content">

          <p className="section-label">
            TRUEQUE LEARNING SESSION
          </p>

          <h1>
            Learn Together.
            <br />
            <span>Grow Together.</span>
          </h1>

          <p>
            Connect with your skill partner and
            exchange knowledge through a structured
            TRUEQUE learning session.
          </p>

          {/* CHAT AND WHITEBOARD */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginTop: "22px",
              flexWrap: "wrap",
            }}
          >
            <Link
              to="/chat"
              aria-label="Open Chat"
              title="Open Chat"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 18px",
                borderRadius: "30px",
                background: "#FFFFFF",
                color: "#182B59",
                border: "1px solid #BAE6FD",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              <span style={{ fontSize: "19px" }}>💬</span>
              Chat
            </Link>

            <Link
              to="/whiteboard"
              aria-label="Open Whiteboard"
              title="Open Whiteboard"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 18px",
                borderRadius: "30px",
                background: "#FFFFFF",
                color: "#182B59",
                border: "1px solid #BAE6FD",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              <span style={{ fontSize: "19px" }}>✎</span>
              Whiteboard
            </Link>
          </div>
        </div>
      </section>

      <section className="session-section">

        <div className="session-layout">

          {/* SESSION BOOKING CALENDAR */}
          <div
            style={{
              background: "#FFFFFF",
              padding: "25px",
              borderRadius: "15px",
              marginBottom: "30px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
            }}
          >
            <p className="section-label">
              PLAN YOUR LEARNING
            </p>

            <h2 style={{ color: "#182B59" }}>
              Session Booking Calendar
            </h2>

            <p>
              Select a date for your skill exchange session.
            </p>

            {/* MONTH NAVIGATION */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "20px 0",
              }}
            >
              <button type="button" onClick={previousMonth}>
                ← Previous
              </button>

              <h3 style={{ color: "#182B59" }}>
                {monthName}
              </h3>

              <button type="button" onClick={nextMonth}>
                Next →
              </button>
            </div>

            {/* WEEK DAYS AND CALENDAR */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "6px",
                textAlign: "center",
              }}
            >
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <strong
                    key={day}
                    style={{
                      color: "#182B59",
                      padding: "10px 0",
                    }}
                  >
                    {day}
                  </strong>
                )
              )}

              {calendarDays.map((day, index) => {
                const dateString = day
                  ? `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                  : "";

                const isPast = day
                  ? new Date(year, month, day) <
                    new Date(new Date().setHours(0, 0, 0, 0))
                  : false;

                const isSelected = selectedDate === dateString;

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!day || isPast}
                    onClick={() => handleDateSelect(day)}
                    style={{
                      padding: "12px 2px",
                      border: "1px solid #BAE6FD",
                      borderRadius: "8px",
                      background: isSelected
                        ? "#182B59"
                        : "#F8FAFC",
                      color: isSelected
                        ? "#FFFFFF"
                        : "#101F40",
                      cursor:
                        !day || isPast
                          ? "not-allowed"
                          : "pointer",
                      opacity: isPast || !day ? 0.35 : 1,
                      fontWeight: isSelected ? "bold" : "normal",
                    }}
                  >
                    {day || ""}
                  </button>
                );
              })}
            </div>

            <p
              style={{
                marginTop: "20px",
                color: "#182B59",
                fontWeight: "bold",
              }}
            >
              {selectedDate
                ? `Selected Date: ${selectedDate}`
                : "Please select a session date."}
            </p>
          </div>

          {/* MAIN SESSION CARD */}
          <div className="session-main-card">

            {loading && <p>Loading your session...</p>}

            {!loading && error && (
              <p className="auth-error">{error}</p>
            )}

            {!loading && !error && !session && (
              <div>
                <p className="section-label">
                  NO UPCOMING SESSION
                </p>

                <h2>You have no scheduled sessions yet.</h2>

                <p>
                  Find a skill partner to book your first one.
                </p>

                <Link
                  to="/matching"
                  className="session-whiteboard-button"
                >
                  Find a Match →
                </Link>
              </div>
            )}

            {!loading && !error && session && (
              <>
                <div className="session-header">
                  <div>
                    <p className="section-label">
                      UPCOMING SESSION
                    </p>

                    <h2>
                      {partner
                        ? `Session with ${partner}`
                        : "Skill Exchange Session"}
                    </h2>
                  </div>

                  <span className="session-status">
                    {statusText}
                  </span>
                </div>

                {/* PARTNER DETAILS */}
                <div className="session-partner">
                  <div className="session-avatar">
                    {partner
                      ? partner.charAt(0).toUpperCase()
                      : "?"}
                  </div>

                  <div>
                    <p className="partner-label">
                      YOUR SKILL PARTNER
                    </p>

                    <h3>
                      {partner || "Your partner"}
                    </h3>
                  </div>
                </div>

                {/* SESSION DETAILS */}
                <div className="session-details">
                  <div className="session-detail">
                    <span>DATE</span>
                    <strong>{dateText}</strong>
                  </div>

                  <div className="session-detail">
                    <span>TIME</span>
                    <strong>{timeText}</strong>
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

                {/* SESSION NOTES */}
                {session.notes && (
                  <div className="session-topic">
                    <p className="section-label">
                      SESSION NOTES
                    </p>
                    <p>{session.notes}</p>
                  </div>
                )}

                {/* SESSION ACTIONS */}
                <div className="session-actions">
                  <a
                    href={session.video_call_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="session-start-button"
                  >
                    Join Video Call →
                  </a>

                  <Link
                    to="/whiteboard"
                    className="session-whiteboard-button"
                  >
                    Open Whiteboard →
                  </Link>
                </div>

                {/* TEACHER NOTES */}
                {isTeacher && (
                  <div className="session-topic">
                    <p className="section-label">
                      WHAT DID YOU TEACH?
                    </p>

                    <textarea
                      rows="4"
                      value={notesText}
                      onChange={(e) =>
                        setNotesText(e.target.value)
                      }
                      placeholder="Write the topics you covered. The learner's quiz is generated from this."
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

                {/* LEARNING QUIZ */}
                {isLearner && session.status === "completed" && (
                  <div className="trueque-review-section">
                    <p className="section-label">
                      CONFIRM YOUR LEARNING
                    </p>

                    <h2>Session Quiz</h2>

                    {session.learning_confirmed && !quiz && (
                      <p>
                        ✓ Learning confirmed. The skill is added
                        to your profile.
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
                        {quiz.map((q, i) => (
                          <div
                            key={q.id}
                            style={{ marginBottom: "18px" }}
                          >
                            <strong>
                              {i + 1}. {q.text}
                            </strong>

                            {Object.entries(q.options).map(
                              ([letter, text]) => (
                                <label
                                  key={letter}
                                  style={{
                                    display: "block",
                                    margin: "6px 0",
                                  }}
                                >
                                  <input
                                    type="radio"
                                    name={`q${i}`}
                                    checked={
                                      quizAnswers[i] === letter
                                    }
                                    onChange={() =>
                                      setQuizAnswers({
                                        ...quizAnswers,
                                        [i]: letter,
                                      })
                                    }
                                  />{" "}
                                  {letter}. {text}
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

                {/* RATING AND REVIEWS */}
                <div className="trueque-review-section">
                  {session.status !== "completed" ? (
                    <>
                      <p className="section-label">
                        AFTER YOUR SESSION
                      </p>

                      <h2>Finished learning?</h2>

                      <p>
                        Mark the session as completed to leave
                        a review.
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
                      <p className="section-label">
                        THANK YOU
                      </p>

                      <h2>You have reviewed this session</h2>
                    </>
                  ) : (
                    <>
                      <p className="section-label">
                        SHARE YOUR EXPERIENCE
                      </p>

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
                                rating >= star
                                  ? "active-star"
                                  : ""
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
                          onChange={(e) =>
                            setReviewText(e.target.value)
                          }
                          placeholder="Share your learning experience..."
                          rows="4"
                        />

                        {reviewError && (
                          <p className="auth-error">
                            {reviewError}
                          </p>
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

          {/* SESSION REVIEWS */}
          <div className="trueque-reviews-display">
            <p className="section-label">
              SESSION FEEDBACK
            </p>

            <h2>Reviews for this session</h2>

            {reviews.length > 0 ? (
              reviews.map((item) => (
                <div
                  className="trueque-review-card"
                  key={item.id}
                >
                  <div className="review-card-header">
                    <h3>{item.reviewer_username}</h3>

                    <span className="review-date">
                      {new Date(
                        item.created_at
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="review-card-stars">
                    {"★".repeat(item.rating)}
                    {"☆".repeat(5 - item.rating)}
                  </div>

                  {item.feedback && <p>{item.feedback}</p>}
                </div>
              ))
            ) : (
              <p>No reviews for this session yet.</p>
            )}
          </div>

          {/* SIDEBAR */}
          <aside className="session-sidebar">

            <div className="session-side-card">
              <p className="section-label">
                SESSION GUIDE
              </p>

              <h2>How It Works</h2>

              <div className="session-step">
                <span>01</span>
                <div>
                  <h3>Connect</h3>
                  <p>
                    Meet your skill exchange partner.
                  </p>
                </div>
              </div>

              <div className="session-step">
                <span>02</span>
                <div>
                  <h3>Learn & Teach</h3>
                  <p>
                    Share knowledge and practice together.
                  </p>
                </div>
              </div>

              <div className="session-step">
                <span>03</span>
                <div>
                  <h3>Review</h3>
                  <p>
                    Give feedback after completing the session.
                  </p>
                </div>
              </div>
            </div>

            <div className="session-side-card session-review-card">
              <div className="review-icon">
                ★
              </div>

              <h3>After Your Session</h3>

              <p>
                Complete a quick review and share your
                experience with your partner.
              </p>

              <Link to="/profile">
                View Profile →
              </Link>
            </div>

          </aside>

        </div>
      </section>
    </div>
  );
}

export default Session;