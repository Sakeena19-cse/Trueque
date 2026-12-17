import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import "./Quiz.css";

// Split "Question? A) x B) y C) z D) w" into a stem and options
const parseQuestion = (text) => {
  const raw = String(text || "").trim();
  const re = /(?:^|\s)\(?([A-D])[\).:]\s+/g;
  const hits = [];
  let m;

  while ((m = re.exec(raw)) !== null) {
    hits.push({ letter: m[1], start: m.index, end: re.lastIndex });
  }

  const ordered = [];
  let expected = "A";
  for (const h of hits) {
    if (h.letter === expected) {
      ordered.push(h);
      expected = String.fromCharCode(expected.charCodeAt(0) + 1);
    }
  }

  if (ordered.length < 2) {
    return {
      stem: raw,
      options: ["A", "B", "C", "D"].map((l) => ({
        letter: l,
        text: `Option ${l}`,
      })),
    };
  }

  return {
    stem: raw.slice(0, ordered[0].start).trim(),
    options: ordered.map((h, i) => ({
      letter: h.letter,
      text: raw
        .slice(
          h.end,
          i + 1 < ordered.length ? ordered[i + 1].start : raw.length
        )
        .trim(),
    })),
  };
};

function Quiz() {
  const [level, setLevel] = useState("intermediate");
  const [stage, setStage] = useState("pick"); // pick | loading | quiz | submitting | result
  const [userSkills, setUserSkills] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [error, setError] = useState("");

  const [quizId, setQuizId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const [result, setResult] = useState(null);

  // LOAD MY SKILLS
  useEffect(() => {
    const load = async () => {
      try {
        const [usRes, skRes] = await Promise.all([
          apiFetch("/skills/user-skills/"),
          apiFetch("/skills/skills/"),
        ]);
        const usData = await usRes.json();
        const skData = await skRes.json();
        const us = Array.isArray(usData) ? usData : usData.results || [];
        const sk = Array.isArray(skData) ? skData : skData.results || [];
        const nameById = Object.fromEntries(sk.map((s) => [s.id, s.name]));

        setUserSkills(
          us
            .map((u) => {
              const isObj = typeof u.skill === "object" && u.skill !== null;
              return {
                id: u.id,
                type: u.skill_type,
                name:
                  u.skill_name ||
                  (isObj ? u.skill.name : nameById[u.skill]),
              };
            })
            .filter((u) => u.name)
        );
      } catch (err) {
        console.warn("Could not load skills:", err);
      }
    };
    load();
  }, []);

  // START A QUIZ FOR THE CHOSEN SKILL
  const startQuiz = async (skill) => {
    setChosen(skill);
    setError("");
    setStage("loading");

    try {
      const res = await apiFetch(
        `/mentor/skill-verification/${skill.id}/start/`,
        { method: "POST" }
      );

      if (!res.ok) {
        setError("Could not generate the quiz. Please try again.");
        setStage("pick");
        return;
      }

      const data = await res.json();
      setQuizId(data.quiz_id);
      setQuestions(
        (data.questions || []).map((q) => ({
          id: q.id,
          ...(Array.isArray(q.options) && q.options.length >= 2
            ? {
                stem: q.text,
                options: q.options.map((t, i) => ({
                  letter: String.fromCharCode(65 + i),
                  text: t,
                })),
              }
            : parseQuestion(q.text)),
        }))
      );
      setCurrentQuestion(0);
      setAnswers({});
      setSelectedAnswer(null);
      setStage("quiz");
    } catch {
      setError("Could not reach the server. Please try again.");
      setStage("pick");
    }
  };

  const question = questions[currentQuestion];

  const handleAnswerClick = (letter) => {
    setSelectedAnswer(selectedAnswer === letter ? null : letter);
  };

  // NEXT QUESTION OR SUBMIT
  const handleNext = async () => {
    if (selectedAnswer === null) return;

    const updated = { ...answers, [String(question.id)]: selectedAnswer };
    setAnswers(updated);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setSelectedAnswer(null);
      return;
    }

    setStage("submitting");

    try {
      const res = await apiFetch(
        `/mentor/skill-verification/${chosen.id}/submit/`,
        {
          method: "POST",
          body: JSON.stringify({ quiz_id: quizId, answers: updated }),
        }
      );

      if (!res.ok) {
        setError("Could not submit the quiz. Please try again.");
        setStage("pick");
        return;
      }

      setResult(await res.json());
      setStage("result");
    } catch {
      setError("Could not reach the server. Please try again.");
      setStage("pick");
    }
  };

  const handleRetry = () => {
    setResult(null);
    setError("");
    setStage("pick");
  };

  // PICK A SKILL
  if (stage === "pick") {
    return (
      <div className="quiz-page">
        <div className="quiz-card">
          <div className="quiz-top">
            <div>
              <p className="quiz-label">SKILL VERIFICATION</p>
              <h1>Choose a skill to verify</h1>
            </div>
          </div>

          {error && <p role="status">{error}</p>}
          <div className="answers" style={{ marginBottom: "16px" }}>
            {["beginner", "intermediate", "advanced"].map((l) => (
              <button
                type="button"
                key={l}
                className={`quiz-option ${level === l ? "selected" : ""}`}
                onClick={() => setLevel(l)}
              >
                <span className="option-text">
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </span>
              </button>
            ))}
          </div>

          {userSkills.length === 0 ? (
            <p>
              You have no skills yet. Add some on the{" "}
              <Link to="/matching">Matching page</Link> first.
            </p>
          ) : (
            <div className="answers">
              {userSkills.map((skill) => (
                <button
                  type="button"
                  key={skill.id}
                  className="quiz-option"
                  onClick={() => startQuiz(skill)}
                >
                  <span className="option-text">
                    {skill.name}
                    {" · "}
                    {skill.type === "offering" ? "Teaching" : "Learning"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // GENERATING / SUBMITTING
  if (stage === "loading" || stage === "submitting") {
    return (
      <div className="quiz-page">
        <div className="quiz-card">
          <p className="quiz-label">SKILL QUIZ</p>
          <h1>{chosen ? chosen.name : "Quiz"}</h1>
          <p>
            {stage === "loading"
              ? "Generating your quiz. This can take a few seconds..."
              : "Checking your answers..."}
          </p>
        </div>
      </div>
    );
  }

  // RESULT
  if (stage === "result" && result) {
    const passed = result.passed;

    return (
      <div className="quiz-page">
        <div className="quiz-result-card">
          <div className="result-icon">{passed ? "✓" : "!"}</div>

          <p className="quiz-label">SKILL VERIFICATION</p>

          <h1>{passed ? "Skill Verified!" : "Keep Learning!"}</h1>

          <p className="result-description">
            {passed
              ? `Congratulations! You passed the ${chosen.name} quiz.`
              : "You have completed the quiz. Keep practicing and try again to improve your score."}
          </p>

          <div className="score-box">
            <span>Your Score</span>
            <strong>{result.score}%</strong>
          </div>

          {passed && (
            <div className="verified-badge">
              ✓ {chosen.name} Verified
            </div>
          )}

          <div className="result-buttons">
            <button className="retry-button" onClick={handleRetry}>
              Try Another Skill
            </button>

            <Link to="/dashboard" className="profile-button">
              View Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // QUIZ
  if (!question) return null;

  return (
    <div className="quiz-page">
      <div className="quiz-card">

        <div className="quiz-top">
          <div>
            <p className="quiz-label">SKILL QUIZ</p>
            <h1>{chosen.name}</h1>
          </div>

          <div className="question-count">
            {currentQuestion + 1} / {questions.length}
          </div>
        </div>

        <div className="progress-container">
          <div
            className="progress-bar"
            style={{
              width: `${((currentQuestion + 1) / questions.length) * 100}%`,
            }}
          />
        </div>

        <div className="question-section">
          <p className="question-number">
            QUESTION {currentQuestion + 1}
          </p>
          <h2>{question.stem}</h2>
        </div>

        <div className="answers">
          {question.options.map((option) => {
            const isSelected = selectedAnswer === option.letter;

            return (
              <button
                type="button"
                key={option.letter}
                className={`quiz-option ${isSelected ? "selected" : ""}`}
                onClick={() => handleAnswerClick(option.letter)}
                aria-pressed={isSelected}
              >
                <span
                  className={`quiz-radio ${isSelected ? "radio-selected" : ""}`}
                >
                  {isSelected ? "✓" : ""}
                </span>

                <span className="option-text">
                  {option.letter}) {option.text}
                </span>
              </button>
            );
          })}
        </div>

        <div className="quiz-bottom">
          <p className="quiz-hint">
            Select one answer and continue.
            You can click the selected answer again to remove the tick.
          </p>

          <button
            type="button"
            className={`next-button ${selectedAnswer === null ? "disabled" : ""}`}
            onClick={handleNext}
            disabled={selectedAnswer === null}
          >
            {currentQuestion === questions.length - 1
              ? "Finish Quiz ✓"
              : "Next Question →"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Quiz;