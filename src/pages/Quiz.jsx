import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import "./Quiz.css";

const parseQuestion = (text) => {
  const raw = String(text || "").trim();
  const regex = /(?:^|\s)\(?([A-D])[).:]\s+/g;
  const matches = [];
  let match;

  while ((match = regex.exec(raw)) !== null) {
    matches.push({
      letter: match[1],
      start: match.index,
      end: regex.lastIndex,
    });
  }

  const ordered = [];
  let expected = "A";

  for (const item of matches) {
    if (item.letter === expected) {
      ordered.push(item);
      expected = String.fromCharCode(expected.charCodeAt(0) + 1);
    }
  }

  if (ordered.length < 2) {
    return {
      stem: raw,
      options: ["A", "B", "C", "D"].map((letter) => ({
        letter,
        text: `Option ${letter}`,
      })),
    };
  }

  return {
    stem: raw.slice(0, ordered[0].start).trim(),
    options: ordered.map((item, index) => ({
      letter: item.letter,
      text: raw
        .slice(
          item.end,
          index + 1 < ordered.length
            ? ordered[index + 1].start
            : raw.length
        )
        .trim(),
    })),
  };
};

function Quiz() {
  const [level, setLevel] = useState("intermediate");
  const [stage, setStage] = useState("pick");
  const [userSkills, setUserSkills] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [error, setError] = useState("");

  const [quizId, setQuizId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [result, setResult] = useState(null);

  // LOAD USER SKILLS
  useEffect(() => {
    const loadSkills = async () => {
      try {
        const [userRes, skillsRes] = await Promise.all([
          apiFetch("/skills/user-skills/"),
          apiFetch("/skills/skills/"),
        ]);

        if (!userRes.ok || !skillsRes.ok) {
          throw new Error("Could not load skills");
        }

        const userData = await userRes.json();
        const skillsData = await skillsRes.json();

        const userSkillsData = Array.isArray(userData)
          ? userData
          : userData.results || [];

        const skills = Array.isArray(skillsData)
          ? skillsData
          : skillsData.results || [];

        const nameById = Object.fromEntries(
          skills.map((skill) => [skill.id, skill.name])
        );

        setUserSkills(
          userSkillsData
            .map((item) => {
              const skillObject =
                typeof item.skill === "object" && item.skill !== null;

              return {
                id: item.id,
                type: item.skill_type,
                name:
                  item.skill_name ||
                  (skillObject
                    ? item.skill.name
                    : nameById[item.skill]),
              };
            })
            .filter((item) => item.name)
        );
      } catch (err) {
        console.warn("Could not load skills:", err);
        setError("Could not load your skills. Please try again.");
      }
    };

    loadSkills();
  }, []);

  // START QUIZ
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
        throw new Error("Quiz generation failed");
      }

      const data = await res.json();

      const formattedQuestions = (data.questions || []).map((question) => ({
        id: question.id,
        ...(Array.isArray(question.options) && question.options.length >= 2
          ? {
              stem: question.text,
              options: question.options.map((text, index) => ({
                letter: String.fromCharCode(65 + index),
                text,
              })),
            }
          : parseQuestion(question.text)),
      }));

      if (!formattedQuestions.length) {
        throw new Error("No questions available");
      }

      setQuizId(data.quiz_id);
      setQuestions(formattedQuestions);
      setCurrentQuestion(0);
      setAnswers({});
      setSelectedAnswer(null);
      setResult(null);
      setStage("quiz");
    } catch (err) {
      setError("Could not generate the quiz. Please try again.");
      setStage("pick");
    }
  };

  const question = questions[currentQuestion];

  const handleAnswerClick = (letter) => {
    setSelectedAnswer((previous) =>
      previous === letter ? null : letter
    );
  };

  // NEXT QUESTION OR SUBMIT QUIZ
  const handleNext = async () => {
    if (selectedAnswer === null || !question) return;

    const updatedAnswers = {
      ...answers,
      [String(question.id)]: selectedAnswer,
    };

    setAnswers(updatedAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setSelectedAnswer(null);
      return;
    }

    setStage("submitting");
    setError("");

    try {
      const res = await apiFetch(
        `/mentor/skill-verification/${chosen.id}/submit/`,
        {
          method: "POST",
          body: JSON.stringify({
            quiz_id: quizId,
            answers: updatedAnswers,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Quiz submission failed");
      }

      setResult(await res.json());
      setStage("result");
    } catch (err) {
      setError("Could not submit the quiz. Please try again.");
      setStage("quiz");
    }
  };

  const handleRetry = () => {
    setResult(null);
    setError("");
    setStage("pick");
  };
    // SKILL SELECTION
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
            {["beginner", "intermediate", "advanced"].map((item) => (
              <button
                type="button"
                key={item}
                className={`quiz-option ${level === item ? "selected" : ""}`}
                onClick={() => setLevel(item)}
              >
                <span className="option-text">
                  {item.charAt(0).toUpperCase() + item.slice(1)}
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
                    {skill.name} ·{" "}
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

  // LOADING AND SUBMITTING
  if (stage === "loading" || stage === "submitting") {
    return (
      <div className="quiz-page">
        <div className="quiz-card">
          <p className="quiz-label">SKILL QUIZ</p>
          <h1>{chosen?.name || "Quiz"}</h1>
          <p>
            {stage === "loading"
              ? "Generating your quiz. This can take a few seconds..."
              : "Checking your answers..."}
          </p>
        </div>
      </div>
    );
  }

  // QUIZ RESULT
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

  // QUIZ QUESTIONS
  if (!question) {
    return (
      <div className="quiz-page">
        <div className="quiz-card">
          <p>No questions available.</p>
          <button type="button" onClick={handleRetry}>
            Back to Skills
          </button>
        </div>
      </div>
    );
  }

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
                  className={`quiz-radio ${
                    isSelected ? "radio-selected" : ""
                  }`}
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
            Select one answer and continue. Click the selected answer again
            to remove the tick.
          </p>

          <button
            type="button"
            className={`next-button ${
              selectedAnswer === null ? "disabled" : ""
            }`}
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