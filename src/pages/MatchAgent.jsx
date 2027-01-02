import React, { useState } from "react";
import { apiFetch } from "../api";

function MatchAgent({ onSent }) {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const call = (url, body) =>
    apiFetch(url, { method: "POST", body: JSON.stringify(body) });

  const ask = async () => {
    if (!message.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await call("/matches/matches/agent/", { message });
      setResult(res.ok ? await res.json() : { reply: "Something went wrong." });
    } catch {
      setResult({ reply: "Could not reach the server." });
    }
    setBusy(false);
  };

  const send = async () => {
    setBusy(true);
    try {
      const res = await call("/matches/matches/", result.request);
      setResult({ reply: res.ok ? "Request sent!" : "Could not send the request." });
      if (res.ok) onSent();
    } catch {
      setResult({ reply: "Could not reach the server." });
    }
    setBusy(false);
  };

  return (
    <section className="selected-skill-section">
      <h2>Match Agent</h2>
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="I want to learn Python"
      />
      <button onClick={ask} disabled={busy}>
        {busy ? "Please wait..." : "Ask"}
      </button>

      {result && <p>{result.reply}</p>}
      {result?.request && (
        <button onClick={send} disabled={busy}>OK, send request</button>
      )}
    </section>
  );
}

export default MatchAgent;