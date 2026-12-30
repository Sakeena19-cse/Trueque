import { useState } from "react";
import { apiFetch } from "../api";
import ConnectVSCode from '../components/ConnectVSCode';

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
        body: JSON.stringify({ code, error_message: errorMessage }),
      });
      const data = res && typeof res.json === "function" ? await res.json() : res;
      if (res && res.ok === false) {
        setError(data.detail || data.error || "Mentor request failed.");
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

  const box = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 16, marginTop: 12 };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <h2>AI Code Mentor</h2>
      <p>Paste your code and the error. The mentor explains the mistake and the concept behind it.</p>
   <p>
        <a href="/trueque-code-mentor-0.0.1.vsix" download>Download VS Code Extension</a>
      </p>
      <ConnectVSCode />
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Paste your code here"
        rows={10}
        style={{ width: "100%", fontFamily: "monospace", padding: 10 }}
      />
      <textarea
        value={errorMessage}
        onChange={(e) => setErrorMessage(e.target.value)}
        placeholder="Paste the error message (optional)"
        rows={3}
        style={{ width: "100%", fontFamily: "monospace", padding: 10, marginTop: 8 }}
      />

      <button onClick={submit} disabled={loading} style={{ marginTop: 10, padding: "10px 18px" }}>
        {loading ? "Analyzing..." : "Explain My Mistake"}
      </button>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {result && (
        <div>
          <div style={box}><h4>What went wrong</h4><p>{result.what_went_wrong}</p></div>
          <div style={box}><h4>Why it went wrong</h4><p>{result.why_it_went_wrong}</p></div>
          <div style={box}><h4>Concept to learn</h4><p>{typeof result.concept === "string" ? result.concept : JSON.stringify(result.concept)}</p></div>
          <div style={box}><h4>How to approach it</h4><p>{result.approach}</p></div>
          {examples.length > 0 && (
            <div style={box}>
              <h4>Practice examples</h4>
              <ul>
                {examples.map((ex, i) => (
                  <li key={i}>{typeof ex === "string" ? ex : JSON.stringify(ex)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}