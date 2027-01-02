import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";

const emptyProfile = {
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  qualification: "",
  location: "",
  username: "",
  photo: "",
};

function Profile() {
  const [isEditing, setIsEditing] = useState(true);
  const [message, setMessage] = useState("");
  const [meId, setMeId] = useState(null);

  const [profile, setProfile] = useState(emptyProfile);
  const [formData, setFormData] = useState(emptyProfile);

  const [learningSkills, setLearningSkills] = useState([]);
  const [teachingSkills, setTeachingSkills] = useState([]);
  const [verifiedNames, setVerifiedNames] = useState([]);
  const [trust, setTrust] = useState(null);

  const [sessionDetails, setSessionDetails] = useState([]);
  const [sessionLoading, setSessionLoading] = useState(true);

  // LOAD PROFILE, SKILLS, TRUST SCORE AND SESSIONS
  useEffect(() => {
    const loadData = async () => {
      try {
        const meRes = await apiFetch("/auth/me/");
        if (!meRes.ok) {
          setIsEditing(true);
          return;
        }

        const me = await meRes.json();
        setMeId(me.id);

        let registeredDetails = {};
        let extras = {};

        try {
          registeredDetails = JSON.parse(
            localStorage.getItem("truequePendingProfile") || "{}"
          );
          extras = JSON.parse(
            localStorage.getItem(`truequeProfile_${me.id}`) || "{}"
          );
        } catch {
          registeredDetails = {};
          extras = {};
        }

        const merged = {
          firstName:
            me.first_name ||
            extras.firstName ||
            registeredDetails.firstName ||
            "",
          lastName:
            me.last_name ||
            extras.lastName ||
            registeredDetails.lastName ||
            "",
          email:
            me.email ||
            extras.email ||
            registeredDetails.email ||
            "",
          mobile:
            me.mobile ||
            extras.mobile ||
            registeredDetails.mobile ||
            "",
          qualification:
            me.qualification ||
            extras.qualification ||
            registeredDetails.qualification ||
            "",
          location:
            me.location ||
            extras.location ||
            registeredDetails.location ||
            "",
          username:
            me.username ||
            extras.username ||
            registeredDetails.username ||
            localStorage.getItem("truequeRegisteredUsername") ||
            "",
          photo: extras.photo || "",
        };

        setProfile(merged);
        setFormData(merged);
        setIsEditing(!(merged.firstName && merged.mobile));

        // LOAD TRUST SCORE
        try {
          const trustRes = await apiFetch(
            `/matches/reviews/trust/${me.id}/`
          );
          if (trustRes.ok) setTrust(await trustRes.json());
        } catch (err) {
          console.warn("Could not load trust score:", err);
        }

        // LOAD USER SKILLS
        try {
          const [userSkillsRes, skillsRes] = await Promise.all([
            apiFetch("/skills/user-skills/"),
            apiFetch("/skills/skills/"),
          ]);

          if (userSkillsRes.ok && skillsRes.ok) {
            const userSkillsData = await userSkillsRes.json();
            const skillsData = await skillsRes.json();

            const userSkills = Array.isArray(userSkillsData)
              ? userSkillsData
              : userSkillsData.results || [];

            const skills = Array.isArray(skillsData)
              ? skillsData
              : skillsData.results || [];

            const nameById = Object.fromEntries(
              skills.map((skill) => [skill.id, skill.name])
            );

            const namedSkills = userSkills
              .map((item) => {
                const skillObject =
                  typeof item.skill === "object" && item.skill !== null;

                return {
                  type: item.skill_type,
                  verified: item.is_verified,
                  name:
                    item.skill_name ||
                    (skillObject
                      ? item.skill.name
                      : nameById[item.skill]),
                };
              })
              .filter((item) => item.name);

            setLearningSkills(
              namedSkills
                .filter((item) => item.type === "wanting")
                .map((item) => item.name)
            );

            setTeachingSkills(
              namedSkills
                .filter((item) => item.type === "offering")
                .map((item) => item.name)
            );

            setVerifiedNames(
              namedSkills
                .filter((item) => item.verified)
                .map((item) => item.name)
            );
          }
        } catch (err) {
          console.warn("Could not load skills:", err);
        }

        // LOAD SESSION DETAILS
        try {
          const sessionsRes = await apiFetch("/matches/sessions/");

          if (sessionsRes.ok) {
            const sessionsData = await sessionsRes.json();
            const sessions = Array.isArray(sessionsData)
              ? sessionsData
              : sessionsData.results || [];

            const mySessions = sessions.filter(
              (item) =>
                item.teacher === me.id || item.learner === me.id
            );

            const detailedSessions = await Promise.all(
              mySessions.map(async (item) => {
                let partnerName = "Session Partner";

                try {
                  const matchRes = await apiFetch(
                    `/matches/matches/${item.match}/`
                  );

                  if (matchRes.ok) {
                    const match = await matchRes.json();
                    partnerName =
                      match.user1_username === me.username
                        ? match.user2_username
                        : match.user1_username;
                  }
                } catch (err) {
                  console.warn("Could not load session partner:", err);
                }

                return { ...item, partnerName };
              })
            );

            detailedSessions.sort(
              (a, b) =>
                new Date(b.scheduled_time) -
                new Date(a.scheduled_time)
            );

            setSessionDetails(detailedSessions);
          }
        } catch (err) {
          console.warn("Could not load session details:", err);
        }
      } catch (err) {
        console.warn("Could not load profile:", err);
        setIsEditing(true);
      } finally {
        setSessionLoading(false);
      }
    };

    loadData();
  }, []);

  // HANDLE FORM INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  // PROFILE PHOTO
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Image size should be below 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((previous) => ({
        ...previous,
        photo: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  // SAVE PROFILE
  const handleSave = async (e) => {
    e.preventDefault();

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.mobile.trim() ||
      !formData.username.trim()
    ) {
      setMessage("Please fill all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      setMessage("Enter a valid 10-digit mobile number.");
      return;
    }

    const updatedProfile = {
      ...formData,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      mobile: formData.mobile.trim(),
      username: formData.username.trim(),
      qualification: formData.qualification.trim(),
      location: formData.location.trim(),
    };

    try {
      localStorage.setItem(
        `truequeProfile_${meId}`,
        JSON.stringify(updatedProfile)
      );
      localStorage.setItem(
        "truequePendingProfile",
        JSON.stringify(updatedProfile)
      );
      localStorage.setItem(
        "truequeRegisteredUsername",
        updatedProfile.username
      );
    } catch {
      setMessage("Could not save profile details.");
      return;
    }

    let synced = false;

    try {
      const res = await apiFetch("/auth/me/", {
        method: "PATCH",
        body: JSON.stringify({
          first_name: updatedProfile.firstName,
          last_name: updatedProfile.lastName,
          email: updatedProfile.email,
          mobile: updatedProfile.mobile,
          qualification: updatedProfile.qualification,
          location: updatedProfile.location,
        }),
      });
      synced = res.ok;
    } catch {
      synced = false;
    }

    setProfile(updatedProfile);
    setFormData(updatedProfile);
    setIsEditing(false);
    setMessage(
      synced
        ? "Profile updated successfully on supported server fields. Username saved on this device."
        : "Profile saved on this device. Some details could not be updated on the server."
    );
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
    setMessage("");
  };

  const displayName =
    `${profile.firstName} ${profile.lastName}`.trim();

  const formatSessionDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };
    return (
    <div className="profile-page">
      {/* PROFILE HEADER */}
      <section className="profile-hero">
        <div className="profile-hero-content">
          <p className="section-label">TRUEQUE PROFILE</p>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and showcase your
            learning and teaching interests.
          </p>
        </div>
      </section>

      <section className="profile-content">
        {/* PERSONAL INFORMATION */}
        <div className="profile-main-card">
          <div className="profile-card-header">
            <div className="profile-avatar">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt="Profile"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
              ) : (
                displayName
                  ? displayName.charAt(0).toUpperCase()
                  : profile.username
                  ? profile.username.charAt(0).toUpperCase()
                  : "?"
              )}
            </div>

            <div>
              <h2>
                {displayName || profile.username || "Student Name"}
              </h2>
              <p>{profile.username ? `@${profile.username}` : "@username"}</p>
            </div>

            <div className="profile-status">Profile</div>
          </div>

          <div className="profile-section">
            <div className="profile-section-title">
              <div>
                <p className="section-label">PERSONAL INFORMATION</p>
                <h2>Your Details</h2>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => {
                    setFormData(profile);
                    setIsEditing(true);
                    setMessage("");
                  }}
                >
                  Edit Profile
                </button>
              )}
            </div>

            {message && (
              <p role="status" style={{ marginBottom: "15px" }}>
                {message}
              </p>
            )}

            <form onSubmit={handleSave}>
              {isEditing && (
                <div className="profile-field">
                  <label>Profile Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhoto}
                  />
                  <small>Maximum image size: 2 MB</small>
                </div>
              )}

              <div className="profile-form-grid">
                {[
                  ["First Name *", "firstName", "Enter first name", true],
                  ["Last Name *", "lastName", "Enter last name", true],
                  ["Email ID *", "email", "Enter email", true],
                  ["Mobile Number *", "mobile", "10-digit mobile number", true],
                  ["Qualification", "qualification", "Enter qualification", false],
                  ["Location", "location", "Enter location", false],
                  ["Username *", "username", "Enter username", true],
                ].map(([label, name, placeholder, required]) => (
                  <div className="profile-field" key={name}>
                    <label>{label}</label>
                    <input
                      type={name === "email" ? "email" : "text"}
                      name={name}
                      placeholder={placeholder}
                      value={formData[name]}
                      onChange={handleChange}
                      disabled={!isEditing}
                      required={required}
                    />
                  </div>
                ))}
              </div>

              {isEditing && (
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginTop: "25px",
                    flexWrap: "wrap",
                  }}
                >
                  <button type="submit" className="profile-save-button">
                    Save Changes →
                  </button>
                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* LEARNING PROGRESS */}
        <div className="profile-progress-card">
          <p className="section-label">MY LEARNING JOURNEY</p>
          <h2>Learning Progress</h2>
          <p className="profile-progress-description">
            Track your learning journey and completed sessions.
          </p>

          <p className="profile-progress-note">
            Your progress will be updated when actual learning activity
            and session completion data are available.
          </p>
        </div>

        {/* SKILLS AND ACHIEVEMENTS */}
        <aside className="profile-sidebar">
          <div className="profile-side-card">
            <p className="section-label">MY SKILLS</p>
            <h2>Skills & Verification</h2>
            <p>Your learning and teaching skills in TRUEQUE.</p>

            <h3 style={{ marginTop: "22px" }}>
              📚 Skills I Want to Learn
            </h3>

            {learningSkills.length > 0 ? (
              learningSkills.map((skill, index) => (
                <div className="profile-skill-item" key={`${skill}-${index}`}>
                  <span className="profile-skill-icon">📖</span>
                  <div>
                    <h3>
                      {skill}
                      {verifiedNames.includes(skill) && " ✓"}
                    </h3>
                    <span>
                      Learning
                      {verifiedNames.includes(skill) ? " · Verified" : ""}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p>No learning skills added yet.</p>
            )}

            <h3 style={{ marginTop: "25px" }}>
              🎓 Skills I Can Teach
            </h3>

            {teachingSkills.length > 0 ? (
              teachingSkills.map((skill, index) => (
                <div className="profile-skill-item" key={`${skill}-${index}`}>
                  <span className="profile-skill-icon">⭐</span>
                  <div>
                    <h3>
                      {skill}
                      {verifiedNames.includes(skill) && " ✓"}
                    </h3>
                    <span>
                      Teaching
                      {verifiedNames.includes(skill) ? " · Verified" : ""}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p>No teaching skills added yet.</p>
            )}

            <Link to="/matching">Manage My Skills →</Link>
          </div>

          {/* VERIFIED BADGES */}
          <div className="profile-side-card verified-badges-card">
            <p className="section-label">MY ACHIEVEMENTS</p>
            <h2>Verified Badges</h2>
            <p>Skills successfully verified through quizzes.</p>

            {verifiedNames.length > 0 ? (
              <div className="verified-badges-list">
                {verifiedNames.map((skill, index) => (
                  <div
                    className="verified-badge-item"
                    key={`${skill}-${index}`}
                  >
                    <span className="verified-badge-icon">✓</span>
                    <div>
                      <h3>{skill}</h3>
                      <span>Verified Skill</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-verified-badges">
                No verified badges yet. Complete a skill quiz to earn a badge.
              </p>
            )}
          </div>

          {/* TRUST SCORE */}
          <div className="profile-side-card">
            <p className="section-label">TRUST SCORE</p>
            <h2>{trust ? trust.trust_score : 0}</h2>

            {trust && trust.review_count > 0 ? (
              <p>
                {"★".repeat(Math.round(trust.average_rating))}
                {"☆".repeat(5 - Math.round(trust.average_rating))}{" "}
                {Number(trust.average_rating).toFixed(1)} / 5 from{" "}
                {trust.review_count} reviews
              </p>
            ) : (
              <p>
                No reviews yet. Complete a session to earn your first rating.
              </p>
            )}
          </div>

          {/* SKILL VERIFICATION */}
          <div className="profile-verification-card">
            <div className="verification-icon">✓</div>
            <h3>Skill Verification</h3>
            <p>
              Complete quizzes to verify your skills and earn verification
              badges.
            </p>
            <Link to="/quiz">Take a Quiz →</Link>
          </div>
        </aside>

        {/* SESSION DETAILS */}
        <div className="profile-session-card">
          <p className="section-label">MY SESSIONS</p>
          <h2>Session Details</h2>

          {sessionLoading ? (
            <p>Loading session details...</p>
          ) : sessionDetails.length > 0 ? (
            <div className="profile-session-list">
              {sessionDetails.map((item) => {
                const sessionDate = formatSessionDate(item.scheduled_time);

                return (
                  <div className="profile-session-item" key={item.id}>
                    <div className="profile-session-heading">
                      <h3>Session #{item.id}</h3>
                      <span
                        className={`profile-session-status ${
                          item.status === "completed"
                            ? "completed"
                            : item.status === "scheduled"
                            ? "scheduled"
                            : ""
                        }`}
                      >
                        {item.status || "Unknown"}
                      </span>
                    </div>

                    <p>
                      <strong>Session Partner:</strong> {item.partnerName}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {sessionDate
                        ? sessionDate.toLocaleDateString()
                        : "Not available"}
                    </p>
                    <p>
                      <strong>Time:</strong>{" "}
                      {sessionDate
                        ? sessionDate.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Not available"}
                    </p>
                    <p>
                      <strong>Role:</strong>{" "}
                      {item.teacher === meId ? "Teacher" : "Learner"}
                    </p>

                    {item.notes && (
                      <p>
                        <strong>Notes:</strong> {item.notes}
                      </p>
                    )}

                    {item.video_call_url && (
                      <p>
                        <strong>Meeting:</strong>{" "}
                        <a
                          href={item.video_call_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open Meeting
                        </a>
                      </p>
                    )}

                    <p>
                      <strong>Learning Quiz:</strong>{" "}
                      {item.learning_confirmed ? "Passed" : "Not confirmed"}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p>No session details available yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Profile;