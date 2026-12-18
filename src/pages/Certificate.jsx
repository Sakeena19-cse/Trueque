import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import "./Certificate.css";

function Certificate() {
  const [studentName, setStudentName] = useState("");
  const [userId, setUserId] = useState(null);
  const [verified, setVerified] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [meRes, usRes, skRes] = await Promise.all([
          apiFetch("/auth/me/"),
          apiFetch("/skills/user-skills/"),
          apiFetch("/skills/skills/"),
        ]);

        if (meRes.ok) {
          const me = await meRes.json();
          setUserId(me.id);
          setStudentName(
            `${me.first_name || ""} ${me.last_name || ""}`.trim() ||
              me.username ||
              ""
          );
        }

        const usData = await usRes.json();
        const skData = await skRes.json();
        const us = Array.isArray(usData) ? usData : usData.results || [];
        const sk = Array.isArray(skData) ? skData : skData.results || [];
        const nameById = Object.fromEntries(sk.map((s) => [s.id, s.name]));

        const seen = new Set();
        const list = [];

        us.filter((u) => u.is_verified).forEach((u) => {
          const isObj = typeof u.skill === "object" && u.skill !== null;
          const name =
            u.skill_name || (isObj ? u.skill.name : nameById[u.skill]);

          if (!name || seen.has(name)) return;
          seen.add(name);

          list.push({
            id: u.id,
            name,
            verifiedAt: u.verified_at,
          });
        });

        setVerified(list);
        if (list.length > 0) setSelectedId(String(list[0].id));
      } catch (err) {
        console.warn("Could not load certificate data:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const selected = verified.find((v) => String(v.id) === selectedId);

  const certificateId = selected
    ? `TQ-${String(userId || 0).padStart(3, "0")}-${String(
        selected.id
      ).padStart(4, "0")}`
    : "";

  const formattedDate =
    selected && selected.verifiedAt
      ? new Date(selected.verifiedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "";

  const handleGenerate = (e) => {
    e.preventDefault();

    if (!studentName.trim() || !selected) {
      alert("Please enter your name and choose a verified skill.");
      return;
    }

    setGenerated(true);
  };

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="certificate-page">

      <main className="certificate-main">
        <div className="certificate-heading">
          <p className="certificate-label">TRUEQUE ACHIEVEMENT</p>
          <h1>Certificate Generator</h1>
          <p>
            Certificates are issued for skills you have verified
            by passing a TRUEQUE skill quiz.
          </p>
        </div>

        {!generated && loading && <p>Loading your verified skills...</p>}

        {!generated && !loading && verified.length === 0 && (
          <div className="certificate-form">
            <h2>No verified skills yet</h2>
            <p>
              Pass a skill quiz to earn a verified skill, then come back
              to generate your certificate.
            </p>
            <Link to="/quiz" className="generate-certificate-btn">
              Take a Quiz →
            </Link>
          </div>
        )}

        {!generated && !loading && verified.length > 0 && (
          <form
            className="certificate-form"
            onSubmit={handleGenerate}
          >
            <h2>Your Certificate</h2>

            <div className="certificate-form-group">
              <label>Name on Certificate</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>
            <div className="certificate-form-group">
              <label>Verified Skill</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {verified.map((v) => (
                  <option key={v.id} value={String(v.id)}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="generate-certificate-btn">
              Generate Certificate
            </button>
          </form>
        )}

        {generated && selected && (
          <div className="certificate-result">
            <div className="certificate-paper" id="certificate-paper">
              <div className="certificate-border">
                <p className="certificate-brand">TRUEQUE</p>
                <p className="certificate-subtitle">
                  SKILL EXCHANGE PLATFORM
                </p>

                <div className="certificate-divider"></div>

                <h2>CERTIFICATE</h2>
                <h3>OF COMPLETION</h3>

                <p className="certificate-presented">
                  This certificate is proudly presented to
                </p>

                <h1 className="certificate-student-name">
                  {studentName}
                </h1>

                <p className="certificate-description">
                  For successfully verifying their skills in
                </p>

                <h2 className="certificate-skill-name">
                  {selected.name}
                </h2>

                <p className="certificate-description">
                  through the TRUEQUE Skill Exchange Platform.
                </p>

                <div className="certificate-bottom">
                  <div>
                    <div className="certificate-sign-line"></div>
                    <p>TRUEQUE Team</p>
                    <small>Authorized Signature</small>
                  </div>

                  <div className="certificate-seal">
                    <span>TRUEQUE</span>
                    <strong>★</strong>
                    <small>ACHIEVEMENT</small>
                  </div>

                  <div>
                    <div className="certificate-sign-line"></div>
                    <p>{formattedDate}</p>
                    <small>Verified On</small>
                  </div>
                </div>

                <p className="certificate-id">
                  Certificate ID: {certificateId}
                </p>
              </div>
            </div>

            <div className="certificate-actions">
              <button
                onClick={handleDownload}
                className="download-certificate-btn"
              >
                Download / Save as PDF
              </button>

              <button
                onClick={() => setGenerated(false)}
                className="edit-certificate-btn"
              >
                Edit Details
              </button>
            </div>

            <p className="certificate-note">
              In the print window, choose "Save as PDF" to save your certificate.
            </p>
          </div>
        )}

        <div className="certificate-back-link">
          <Link to="/dashboard">← Back to Dashboard</Link>
        </div>
      </main>

    </div>
  );
}

export default Certificate;