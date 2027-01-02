import { useState } from "react";
import { apiFetch } from "../api";
import ConnectVSCode from "../components/ConnectVSCode";

export default function CodeMentor() {
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!code.trim()) {
      setError("Please paste your code first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await apiFetch("/mentor/code-mentor/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          error_message: errorMessage,
        }),
      });

      const data =
        res && typeof res.json === "function"
          ? await res.json()
          : res;

      if (res && res.ok === false) {
        setError(
          data.detail ||
          data.error ||
          "Mentor request failed."
        );
      } else {
        setResult(data);
      }
    } catch (e) {
      setError("Could not reach the mentor. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const examples = Array.isArray(result?.practice_examples)
    ? result.practice_examples
    : [];

  const formatValue = (value) =>
    typeof value === "string"
      ? value
      : value
        ? JSON.stringify(value, null, 2)
        : "No information available.";

  return (
    <div className="code-mentor-page">

      {/* HEADER */}
      <section className="code-mentor-hero">
        <div className="code-mentor-hero-content">
          <span className="code-mentor-label">
            TRUEQUE LEARNING ASSISTANT
          </span>

          <h1>
            AI Code <span>Mentor</span>
          </h1>

          <p>
            Understand your coding mistakes, learn the concepts
            and improve your programming skills.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="code-mentor-container">

        {/* VS CODE CONNECTION */}
        <section className="code-mentor-connect">
          <h2>Connect with VS Code</h2>
          <p>
            Use the TRUEQUE Code Mentor extension with your
            Visual Studio Code editor.
          </p>

          <a
            href="/trueque-code-mentor-0.0.1.vsix"
            download
            className="code-mentor-download"
          >
            Download VS Code Extension
          </a>

          <div className="code-mentor-connect-box">
            <ConnectVSCode />
          </div>
        </section>

        {/* CODE INPUT */}
        <section className="code-mentor-editor">

          <div className="code-mentor-section-heading">
            <div>
              <span className="code-mentor-small-label">
                CODE ANALYSIS
              </span>
              <h2>Explain My Code</h2>
              <p>
                Paste your code below and let AI help you
                understand your mistakes.
              </p>
            </div>
            <span className="code-mentor-icon">{"</>"}</span>
          </div>

          <label htmlFor="mentor-code">
            Your Code
          </label>

          <textarea
            id="mentor-code"
            className="code-mentor-textarea"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here..."
            rows={12}
            spellCheck={false}
          />

          <label htmlFor="mentor-error">
            Error Message
            <span className="optional-text"> (Optional)</span>
          </label>

          <textarea
            id="mentor-error"
            className="code-mentor-error-input"
            value={errorMessage}
            onChange={(e) => setErrorMessage(e.target.value)}
            placeholder="Paste the error message here..."
            rows={4}
            spellCheck={false}
          />

          {error && (
            <div className="code-mentor-error">
              {error}
            </div>
          )}

          <button
            type="button"
            className="code-mentor-submit"
            onClick={submit}
            disabled={loading}
          >
            {loading ? "Analyzing Your Code..." : "Explain My Mistake"}
          </button>
        </section>

        {/* AI RESULT */}
        {result && (
          <section className="code-mentor-results">

            <div className="code-mentor-result-heading">
              <span className="code-mentor-small-label">
                AI ANALYSIS
              </span>
              <h2>Your Learning Results</h2>
              <p>
                Understand the problem and improve your coding knowledge.
              </p>
            </div>

            <div className="code-mentor-result-card">
              <span className="result-number">01</span>
              <h3>What Went Wrong?</h3>
              <p>{formatValue(result.what_went_wrong)}</p>
            </div>

            <div className="code-mentor-result-card">
              <span className="result-number">02</span>
              <h3>Why It Went Wrong?</h3>
              <p>{formatValue(result.why_it_went_wrong)}</p>
            </div>

            <div className="code-mentor-result-card">
              <span className="result-number">03</span>
              <h3>Concept to Learn</h3>
              <p>{formatValue(result.concept)}</p>
            </div>

            <div className="code-mentor-result-card">
              <span className="result-number">04</span>
              <h3>How to Approach It</h3>
              <p>{formatValue(result.approach)}</p>
            </div>

            {examples.length > 0 && (
              <div className="code-mentor-result-card">
                <span className="result-number">05</span>
                <h3>Practice Examples</h3>

                <ul className="code-mentor-examples">
                  {examples.map((ex, i) => (
                    <li key={i}>
                      {formatValue(ex)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </section>
        )}
      </div>
    </div>
  );
}