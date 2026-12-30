import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  // DASHBOARD DATA
  const [data, setData] = useState({
    learningSkills: [],
    teachingSkills: [],
    matches: [],
    verifiedSkills: [],
  });

  // SEARCH
  const [searchSkill, setSearchSkill] = useState("");

  // LEARNING COMPLETION
  const [completedLearningSkills, setCompletedLearningSkills] = useState(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem("truequeCompletedLearningSkills")
        ) || []
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "truequeCompletedLearningSkills",
      JSON.stringify(completedLearningSkills)
    );
  }, [completedLearningSkills]);

  const markSkillCompleted = (skill) => {
    setCompletedLearningSkills((previous) =>
      previous.includes(skill)
        ? previous.filter((item) => item !== skill)
        : [...previous, skill]
    );
  };

  // LEARNING PROGRESS CALCULATIONS
  const totalLearningSkills = data.learningSkills.length;

  const completedCount = data.learningSkills.filter((skill) =>
    completedLearningSkills.includes(skill)
  ).length;

  const progressPercentage =
    totalLearningSkills > 0
      ? Math.round((completedCount / totalLearningSkills) * 100)
      : 0;

  // ACHIEVEMENTS
  const badges = [
    {
      id: 1,
      title: "First Skill",
      description: "Complete your first learning skill.",
      icon: "🌱",
      unlocked: completedCount >= 1,
    },
    {
      id: 2,
      title: "Learning Champion",
      description: "Complete 3 learning skills.",
      icon: "🏆",
      unlocked: completedCount >= 3,
    },
    {
      id: 3,
      title: "Skill Verified",
      description: "Successfully verify a skill.",
      icon: "🎖️",
      unlocked: data.verifiedSkills.length >= 1,
    },
    {
      id: 4,
      title: "Community Helper",
      description: "Add a skill that you can teach.",
      icon: "🤝",
      unlocked:
        data.teachingSkills.length >= 1 || data.matches.length >= 1,
    },
    {
      id: 5,
      title: "Learning Explorer",
      description: "Select your first learning skill.",
      icon: "🚀",
      unlocked: data.learningSkills.length >= 1,
    },
  ];

  const unlockedBadges = badges.filter(
    (badge) => badge.unlocked
  ).length;

  // LOAD DATA FROM BACKEND
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const skillsRes = await apiFetch("/skills/user-skills/");
        const skillsData = await skillsRes.json();

        const userSkills = Array.isArray(skillsData)
          ? skillsData
          : skillsData.results || [];

        const matchesRes = await apiFetch("/matches/matches/");
        const matchesData = await matchesRes.json();

        const allMatches = Array.isArray(matchesData)
          ? matchesData
          : matchesData.results || [];

        setData({
          learningSkills: userSkills
            .filter((s) => s.skill_type === "wanting")
            .map((s) => s.skill_name),

          teachingSkills: userSkills
            .filter((s) => s.skill_type === "offering")
            .map((s) => s.skill_name),

          verifiedSkills: [
            ...new Set(
              userSkills
                .filter((s) => s.is_verified)
                .map((s) => s.skill_name)
            ),
          ],

          matches: allMatches
            .filter((m) => m.status === "accepted")
            .map(
              (m) =>
                `${m.user1_username} ↔ ${m.user2_username}`
            ),
        });
      } catch (err) {
        console.warn("Could not load dashboard:", err);
      }
    };

    loadDashboard();

    window.addEventListener("focus", loadDashboard);

    return () => {
      window.removeEventListener("focus", loadDashboard);
    };
  }, []);

  // SEARCH HANDLER
  const handleSearch = (e) => {
    e.preventDefault();

    const skill = searchSkill.trim();

    if (!skill) return;

    navigate(`/matching?search=${encodeURIComponent(skill)}`);
  };

  return (
    <div className="dashboard-page">

      {/* WELCOME HERO */}
      <section className="dashboard-hero">
        <div className="dashboard-hero-content">
          <span className="dashboard-eyebrow">
            YOUR TRUEQUE SPACE
          </span>

          <h1>
            Grow your skills.
            <br />
            <span>Share your knowledge.</span>
          </h1>

          <p>
            Every skill has value. Keep learning, connect with people
            and turn what you know into something meaningful.
          </p>
        </div>

        <div className="hero-decoration">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-center-icon">✦</div>
          <span className="hero-floating-icon">✧</span>
        </div>
      </section>

      {/* DASHBOARD TOP BAR */}
      <div className="dashboard-topbar">
        <div>
          <span className="dashboard-eyebrow">
            YOUR OVERVIEW
          </span>
          <h2>Dashboard Overview</h2>
        </div>
      </div>

      {/* SKILL SEARCH */}
      <section className="dashboard-search-section">
        <div>
          <span className="dashboard-eyebrow">
            DISCOVER SOMETHING NEW
          </span>

          <h2>What would you like to learn?</h2>

          <p>
            Search for a skill and find people to learn or exchange
            knowledge with.
          </p>
        </div>

        <form
          className="dashboard-search-box"
          onSubmit={handleSearch}
        >
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search skills like Python, UI/UX, Java..."
            value={searchSkill}
            onChange={(e) => setSearchSkill(e.target.value)}
          />

          <button type="submit">
            Search
          </button>
        </form>
      </section>

      {/* OVERVIEW CARDS */}
      <section className="dashboard-stats">

        <div className="dashboard-stat-card stat-learning">
          <div className="stat-card-top">
            <span className="stat-icon">↗</span>
            <span className="stat-label">LEARNING</span>
          </div>

          <strong>
            {String(data.learningSkills.length).padStart(2, "0")}
          </strong>

          <h3>Skills Learning</h3>
          <p>Skills you're currently developing</p>
        </div>

        <div className="dashboard-stat-card stat-teaching">
          <div className="stat-card-top">
            <span className="stat-icon">✧</span>
            <span className="stat-label">SHARING</span>
          </div>

          <strong>
            {String(data.teachingSkills.length).padStart(2, "0")}
          </strong>

          <h3>Skills Teaching</h3>
          <p>Knowledge you can share</p>
        </div>

        <div className="dashboard-stat-card stat-matches">
          <div className="stat-card-top">
            <span className="stat-icon">⌘</span>
            <span className="stat-label">CONNECTIONS</span>
          </div>

          <strong>
            {String(data.matches.length).padStart(2, "0")}
          </strong>

          <h3>My Matches</h3>
          <p>People connected with you</p>
        </div>

        <div className="dashboard-stat-card stat-verified">
          <div className="stat-card-top">
            <span className="stat-icon">✓</span>
            <span className="stat-label">ACHIEVEMENTS</span>
          </div>

          <strong>
            {String(data.verifiedSkills.length).padStart(2, "0")}
          </strong>

          <h3>Verified Skills</h3>
          <p>Skills you've successfully verified</p>
        </div>

      </section>

      {/* LEARNING PROGRESS */}
      <section className="dashboard-panel learning-progress-section">

        <div className="panel-heading">
          <div>
            <span className="dashboard-eyebrow">
              KEEP MOVING FORWARD
            </span>

            <h2>Your Learning Progress</h2>

            <p>
              Small steps lead to meaningful progress.
            </p>
          </div>

          <div className="progress-percentage">
            {progressPercentage}%
          </div>
        </div>

        <div className="learning-overview">

          <div>
            <strong>
              {completedCount}/{totalLearningSkills}
            </strong>
            <span>Completed</span>
          </div>

          <div>
            <strong>
              {totalLearningSkills - completedCount}
            </strong>
            <span>In progress</span>
          </div>

          <div>
            <strong>{totalLearningSkills}</strong>
            <span>Total skills</span>
          </div>

        </div>

        <div className="learning-progress-bar">
          <div
            className="learning-progress-fill"
            style={{
              width: `${progressPercentage}%`,
            }}
          />
        </div>

        <div className="learning-progress-list">

          {data.learningSkills.length > 0 ? (
            data.learningSkills.map((skill) => {
              const completed =
                completedLearningSkills.includes(skill);

              return (
                <div
                  className="learning-progress-item"
                  key={skill}
                >
                  <div className="progress-skill-info">

                    <span
                      className={
                        completed
                          ? "skill-check completed"
                          : "skill-check"
                      }
                    >
                      {completed ? "✓" : "○"}
                    </span>

                    <div>
                      <h3>{skill}</h3>

                      <p>
                        {completed
                          ? "Completed successfully"
                          : "Keep going — you're making progress"}
                      </p>
                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => markSkillCompleted(skill)}
                    className="learning-complete-button"
                  >
                    {completed
                      ? "Undo"
                      : "Mark completed"}
                  </button>
                </div>
              );
            })
          ) : (
            <p className="empty-message">
              No learning skills yet. Explore skills to begin
              your journey.
            </p>
          )}

        </div>
      </section>

      {/* ACHIEVEMENTS AND BADGES */}
      <section className="dashboard-panel achievements-section">

        <div className="panel-heading">
          <div>
            <span className="dashboard-eyebrow">
              MILESTONES
            </span>

            <h2>Achievements & Badges</h2>

            <p>
              Every achievement is a step forward.
            </p>
          </div>

          <div className="badge-summary">
            <strong>
              {unlockedBadges}/{badges.length}
            </strong>
            <span>Unlocked</span>
          </div>
        </div>

        <div className="achievements-grid">

          {badges.map((badge) => (
            <div
              className={`achievement-card ${
                badge.unlocked
                  ? "badge-unlocked"
                  : "badge-locked"
              }`}
              key={badge.id}
            >
              <div className="achievement-icon">
                {badge.unlocked ? badge.icon : "🔒"}
              </div>

              <h3>{badge.title}</h3>

              <p>{badge.description}</p>

              <span>
                {badge.unlocked
                  ? "✓ Unlocked"
                  : "Not unlocked yet"}
              </span>
            </div>
          ))}

        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="dashboard-actions">

        <div>
          <span className="dashboard-eyebrow">
            MAKE YOUR NEXT MOVE
          </span>

          <h2>What would you like to do today?</h2>

          <p>
            Discover new skills, verify your knowledge or
            connect with learners.
          </p>
        </div>

        <div className="action-buttons">

          <Link
            to="/matching"
            className="dashboard-primary-button"
          >
            Find skill matches →
          </Link>

          <Link
            to="/quiz"
            className="dashboard-secondary-button"
          >
            Verify a skill
          </Link>

          <Link
            to="/profile"
            className="dashboard-secondary-button"
          >
            My profile
          </Link>

        </div>

      </section>

    </div>
  );
}

export default Dashboard;