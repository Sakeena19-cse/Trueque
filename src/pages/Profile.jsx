import React, { useState, useEffect } from "react";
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

  // LOAD PROFILE (backend account + locally saved extras for this user)
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await apiFetch("/auth/me/");

if (!res.ok) {
  setIsEditing(true);
  return;
}
        const me = await res.json();
        setMeId(me.id);
        try {
  const tRes = await apiFetch(`/matches/reviews/trust/${me.id}/`);
  if (tRes.ok) setTrust(await tRes.json());
} catch (err) {
  console.warn("Could not load trust score:", err);
}

        let extras = null;
        try {
          extras = JSON.parse(
            localStorage.getItem(`truequeProfile_${me.id}`)
          );
        } catch {
          extras = null;
        }

        const merged = {
          ...emptyProfile,
          firstName: me.first_name || "",
          lastName: me.last_name || "",
          email: me.email || "",
          username: me.username || "",
          mobile: me.mobile || "",
          qualification: me.qualification || "",
          location: me.location || "",
          photo: extras?.photo || "",
        };

        setProfile(merged);
        setFormData(merged);
        // open the form straight away if the profile is still incomplete
        setIsEditing(!(merged.firstName && merged.mobile));
      } catch (err) {
  console.warn("Could not load profile:", err);
  setIsEditing(true);
}
    };

    // LOAD SKILLS FROM THE BACKEND
    const loadSkills = async () => {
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

        const named = us
          .map((u) => {
            const isObj = typeof u.skill === "object" && u.skill !== null;
            return {
              type: u.skill_type,
              verified: u.is_verified,
              name:
                u.skill_name ||
                (isObj ? u.skill.name : nameById[u.skill]),
            };
          })
          .filter((u) => u.name);

        setLearningSkills(
          named.filter((u) => u.type === "wanting").map((u) => u.name)
        );
        setTeachingSkills(
          named.filter((u) => u.type === "offering").map((u) => u.name)
        );
        setVerifiedNames(
          named.filter((u) => u.verified).map((u) => u.name)
        );
      } catch (err) {
        console.warn("Could not load skills:", err);
      }
    };

    loadProfile();
    loadSkills();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];

    if (file) {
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
        setFormData({
          ...formData,
          photo: reader.result,
        });
      };

      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.mobile.trim()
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
    // extras stay on this device, saved per account
    try {
      localStorage.setItem(
        `truequeProfile_${meId}`,
        JSON.stringify({ photo: formData.photo })
      );
    } catch {
      setMessage("Could not save the photo. Try a smaller image.");
      return;
    }

    // name and email go to the backend
    let synced = false;
    try {
      const res = await apiFetch("/auth/me/", {
        method: "PATCH",
       body: JSON.stringify({
          first_name: formData.firstName.trim(),
          last_name: formData.lastName.trim(),
          email: formData.email.trim(),
          mobile: formData.mobile.trim(),
          qualification: formData.qualification.trim(),
          location: formData.location.trim(),
        }),
      });
      synced = res.ok;
    } catch {
      synced = false;
    }

    setProfile(formData);
    setIsEditing(false);
    setMessage(
      synced
        ? "Profile updated successfully!"
        : "Saved on this device. Name and email could not be updated on the server yet."
    );
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
    setMessage("");
  };

  const displayName =
    `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <div className="profile-page">

      <section className="profile-hero">
        <div className="profile-hero-content">
          <p className="section-label">TRUEQUE PROFILE</p>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and showcase
            your learning and teaching interests.
          </p>
        </div>
      </section>

      <section className="profile-content">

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
                    borderRadius: "50%"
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
              <h2>{displayName || profile.username || "Student Name"}</h2>
              <p>
                {profile.username
                  ? `@${profile.username}`
                  : "@username"}
              </p>
            </div>

            <div className="profile-status">
              Profile
            </div>

          </div>

          <div className="profile-section">

            <div className="profile-section-title">
              <div>
                <p className="section-label">
                  PERSONAL INFORMATION
                </p>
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

                <div className="profile-field">
                  <label>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="profile-field">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="profile-field">
                  <label>Email ID *</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="profile-field">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    name="mobile"
                    placeholder="10-digit mobile number"
                    value={formData.mobile}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="profile-field">
                  <label>Qualification</label>
                  <input
                    type="text"
                    name="qualification"
                    placeholder="Enter qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="profile-field">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Enter location"
                    value={formData.location}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="profile-field">
                  <label>Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    disabled
                  />
                </div>

              </div>

              {isEditing && (
                <div style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "25px",
                  flexWrap: "wrap"
                }}>
                  <button
                    type="submit"
                    className="profile-save-button"
                  >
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

        <aside className="profile-sidebar">

          <div className="profile-side-card">

            <p className="section-label">MY SKILLS</p>
            <h2>Skills & Verification</h2>

            <p>
              Your learning and teaching skills in TRUEQUE.
            </p>

            <h3 style={{ marginTop: "22px" }}>
              📚 Skills I Want to Learn
            </h3>

            {learningSkills.length > 0 ? (
              learningSkills.map((skill, index) => (
                <div className="profile-skill-item" key={index}>
                  <span className="profile-skill-icon">📖</span>
                  <div>
                    <h3>
                      {skill}
                      {verifiedNames.includes(skill) && " ✓"}
                    </h3>
                    <span>
                      Learning{verifiedNames.includes(skill) ? " · Verified" : ""}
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
                <div className="profile-skill-item" key={index}>
                  <span className="profile-skill-icon">⭐</span>
                  <div>
                   <h3>
                      {skill}
                      {verifiedNames.includes(skill) && " ✓"}
                    </h3>
                    <span>
                      Teaching{verifiedNames.includes(skill) ? " · Verified" : ""}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p>No teaching skills added yet.</p>
            )}

            <Link to="/matching">
              Manage My Skills →
            </Link>

          </div>
          <div className="profile-side-card">
  <p className="section-label">TRUST SCORE</p>
  <h2>{trust ? trust.trust_score : 0}</h2>
  {trust && trust.review_count > 0 ? (
    <p>
      {"★".repeat(Math.round(trust.average_rating))}
      {"☆".repeat(5 - Math.round(trust.average_rating))}{" "}
      {Number(trust.average_rating).toFixed(1)} / 5 from{" "}
      {trust.review_count} review{trust.review_count === 1 ? "" : "s"}
    </p>
  ) : (
    <p>No reviews yet. Complete a session to earn your first rating.</p>
  )}
</div>

          <div className="profile-verification-card">
            <div className="verification-icon">✓</div>
            <h3>Skill Verification</h3>
            <p>
              Complete quizzes to verify your skills
              and earn verification badges.
            </p>
            <Link to="/quiz">Take a Quiz →</Link>
          </div>

        </aside>
      </section>
    </div>
  );
}

export default Profile;