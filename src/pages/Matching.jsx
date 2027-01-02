import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import MatchAgent from "./MatchAgent";

const skillList = [
  "Full Stack Developer", "Full Stack Web Development", "Full Stack JavaScript",
  "MERN Stack Development", "MEAN Stack Development", "Frontend Development",
  "Backend Development", "Web Development", "HTML", "CSS", "JavaScript",
  "React.js", "Angular", "Vue.js", "Node.js", "Express.js", "Python", "Java",
  "C Programming", "C++ Programming", "Data Structures", "Software Development",
  "Mobile App Development", "Android Development", "iOS Development",
  "UI/UX Design", "Graphic Design", "Figma", "Canva", "Adobe Photoshop",
  "Photography", "Video Editing", "Digital Marketing", "Social Media Marketing",
  "SEO", "Content Writing", "Communication Skills", "Public Speaking",
  "English Speaking", "Leadership", "Problem Solving", "Data Analytics",
  "Data Science", "Machine Learning", "Artificial Intelligence", "Deep Learning",
  "SQL", "MySQL", "MongoDB", "Database Management", "Cloud Computing", "AWS",
  "Microsoft Azure", "Cybersecurity", "Ethical Hacking", "Excel", "Power BI",
  "Tableau", "Python for Data Science", "Teaching", "Mathematics",
  "Accounting", "Business Management"
];

function getSavedData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

const matchKey = (m) => `${m.my_userskill_id}-${m.their_userskill_id}`;

function Matching() {
  const [search, setSearch] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const [learningSkills, setLearningSkills] = useState([]);
  const [teachingSkills, setTeachingSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [verifiedSkills, setVerifiedSkills] = useState([]);

  const [matches, setMatches] = useState(
    () => getSavedData("truequeMatches")
  );

  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [skillType, setSkillType] = useState("All");

  const [realMatches, setRealMatches] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [me, setMe] = useState(null);
  const [trustById, setTrustById] = useState({});
  const [aiRank, setAiRank] = useState({});

  const suggestedKeys = suggested.map(matchKey).sort().join(",");

  // AI RANKING AND REASONS
  useEffect(() => {
    if (!suggestedKeys) return;

    let cancelled = false;

    apiFetch("/matches/matches/recommend_matches/")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (cancelled) return;

        setAiRank(
          Object.fromEntries(
            data.map((m, rank) => [
              matchKey(m),
              { rank, reason: m.reason }
            ])
          )
        );
      })
      .catch((err) =>
        console.warn("Could not load AI ranking:", err)
      );

    return () => {
      cancelled = true;
    };
  }, [suggestedKeys]);

  // LOAD REAL MATCHES FROM BACKEND
  const loadMatches = async () => {
    try {
      const meRes = await apiFetch("/auth/me/");
      if (meRes.ok) setMe(await meRes.json());

      const res = await apiFetch("/matches/matches/");
      const data = await res.json();

      setRealMatches(
        Array.isArray(data) ? data : data.results || []
      );

      const res2 = await apiFetch("/matches/matches/find_matches/");
      const data2 = await res2.json();

      const list = data2.direct_matches || [];
      setSuggested(list);

      const ids = [
        ...new Set(list.map((m) => m.other_user_id))
      ];

      const entries = await Promise.all(
        ids.map(async (id) => {
          try {
            const r = await apiFetch(
              `/matches/reviews/trust/${id}/`
            );

            return [id, r.ok ? await r.json() : null];
          } catch {
            return [id, null];
          }
        })
      );

      setTrustById(Object.fromEntries(entries));
    } catch (err) {
      console.warn("Could not load matches:", err);
    }
  };

  // LOAD USER SKILLS FROM BACKEND
  const loadSkills = async () => {
    try {
      const [usRes, skRes] = await Promise.all([
        apiFetch("/skills/user-skills/"),
        apiFetch("/skills/skills/"),
      ]);

      const usData = await usRes.json();
      const skData = await skRes.json();

      const us = Array.isArray(usData)
        ? usData
        : usData.results || [];

      const sk = Array.isArray(skData)
        ? skData
        : skData.results || [];

      const nameById = Object.fromEntries(
        sk.map((s) => [s.id, s.name])
      );

      const named = us
        .map((u) => {
          const isObj =
            typeof u.skill === "object" && u.skill !== null;

          return {
            id: u.id,
            type: u.skill_type,
            verified: u.is_verified,
            name:
              u.skill_name ||
              (isObj ? u.skill.name : nameById[u.skill]),
          };
        })
        .filter((u) => u.name);

      setUserSkills(named);

      setLearningSkills(
        named
          .filter((u) => u.type === "wanting")
          .map((u) => u.name)
      );

      setTeachingSkills(
        named
          .filter((u) => u.type === "offering")
          .map((u) => u.name)
      );

      setVerifiedSkills(
        named
          .filter((u) => u.verified)
          .map((u) => u.name)
      );
    } catch (err) {
      console.warn("Could not load skills:", err);
    }
  };

  const removeSkill = async (name, type) => {
    const target = userSkills.find(
      (u) => u.name === name && u.type === type
    );

    if (!target) return;

    await apiFetch(`/skills/user-skills/${target.id}/`, {
      method: "DELETE",
    });

    loadSkills();
    loadMatches();
  };

  useEffect(() => {
    loadMatches();
    loadSkills();
  }, []);

  const respondToMatch = async (id, action) => {
    await apiFetch(
      `/matches/matches/${id}/${action}/`,
      { method: "POST" }
    );

    loadMatches();
  };

  const sendRequest = async (m) => {
    const res = await apiFetch("/matches/matches/", {
      method: "POST",
      body: JSON.stringify({
        user2: m.other_user_id,
        user1_skill: m.my_userskill_id,
        user2_skill: m.their_userskill_id,
      }),
    });

    if (!res.ok) {
      alert("Could not send the request.");
      return;
    }

    loadMatches();
  };

  const existingMatch = (m) =>
    realMatches.find(
      (r) =>
        (r.user1 === m.other_user_id ||
          r.user2 === m.other_user_id) &&
        r.status !== "rejected"
    );

  // SAVE LOCAL MATCH DATA
  useEffect(() => {
    localStorage.setItem(
      "truequeMatches",
      JSON.stringify(matches)
    );
  }, [matches]);
    // GET SKILL CATEGORY
  const getSkillCategory = (skill) => {
    const categories = {
      Programming: [
        "Full Stack", "Frontend", "Backend",
        "Web Development", "HTML", "CSS",
        "JavaScript", "React", "Angular", "Vue",
        "Node", "Express", "Python", "Java",
        "C Programming", "C++", "Software Development",
        "Mobile App", "Android", "iOS",
        "Data Structures", "SQL", "MySQL", "MongoDB"
      ],

      Design: [
        "UI/UX", "Graphic Design", "Figma",
        "Canva", "Photoshop", "Photography",
        "Video Editing"
      ],

      Business: [
        "Digital Marketing", "Social Media",
        "SEO", "Content Writing", "Accounting",
        "Business Management", "Excel", "Leadership"
      ],

      Data: [
        "Data Analytics", "Data Science",
        "Machine Learning", "Artificial Intelligence",
        "Deep Learning", "Power BI", "Tableau",
        "Database Management", "Cloud Computing",
        "AWS", "Microsoft Azure", "Cybersecurity",
        "Ethical Hacking"
      ],

      Other: [
        "Communication Skills", "Public Speaking",
        "English Speaking", "Problem Solving",
        "Teaching", "Mathematics"
      ]
    };

    for (const [category, skills] of Object.entries(categories)) {
      if (
        skills.some((item) =>
          skill.toLowerCase().includes(item.toLowerCase())
        )
      ) {
        return category;
      }
    }

    return "Other";
  };

  // FILTER SKILLS: SHOW ONLY AFTER SEARCH
  const filteredSkills = search.trim()
    ? skillList.filter((skill) => {
        const matchesSearch = skill
          .toLowerCase()
          .includes(search.trim().toLowerCase());

        const matchesCategory =
          selectedCategory === "All" ||
          getSkillCategory(skill) === selectedCategory;

        const matchesType =
          skillType === "All" ||
          (skillType === "Learning" &&
            learningSkills.includes(skill)) ||
          (skillType === "Teaching" &&
            teachingSkills.includes(skill));

        return (
          matchesSearch &&
          matchesCategory &&
          matchesType
        );
      })
    : [];

  // SAVE A SKILL TO BACKEND
  const saveToBackend = async (skillName, type) => {
    try {
      const categoryMap = {
        Programming: "programming",
        Data: "programming",
        Design: "design",
        Business: "business",
      };

      const category =
        categoryMap[getSkillCategory(skillName)] || "other";

      // Find the skill or create it
      const listRes = await apiFetch("/skills/skills/");
      const listData = await listRes.json();

      const allSkills = Array.isArray(listData)
        ? listData
        : listData.results || [];

      let skill = allSkills.find(
        (s) =>
          s.name.toLowerCase() === skillName.toLowerCase()
      );

      if (!skill) {
        const createRes = await apiFetch("/skills/skills/", {
          method: "POST",
          body: JSON.stringify({
            name: skillName,
            category,
            description: `Learn and teach ${skillName}`,
          }),
        });

        skill = await createRes.json();
      }

      // Link skill to the logged-in user
      await apiFetch("/skills/user-skills/", {
        method: "POST",
        body: JSON.stringify({
          skill: skill.id,
          proficiency:
            type === "wanting" ? "beginner" : "intermediate",
          skill_type: type,
        }),
      });

      await loadSkills();
      loadMatches();
    } catch (err) {
      console.warn("Could not save skill to backend:", err);
    }
  };

  // ADD LEARNING SKILL
  const addLearningSkill = (skill) => {
    if (!learningSkills.includes(skill)) {
      saveToBackend(skill, "wanting");
    }

    setSelectedSkill(skill);
  };

  // ADD TEACHING SKILL
  const addTeachingSkill = (skill) => {
    if (!teachingSkills.includes(skill)) {
      saveToBackend(skill, "offering");
    }

    setSelectedSkill(skill);
  };

  // CREATE MATCH
  const createMatch = (skill) => {
    setMatches((previous) =>
      previous.includes(skill)
        ? previous
        : [...previous, skill]
    );

    setSelectedSkill(skill);
  };

  // SELECT SEARCH SUGGESTION
  const chooseSuggestion = (skill) => {
    setSearch(skill);
    setSelectedSkill(skill);
    setSuggestionsOpen(false);
  };

  // ADD CUSTOM SKILL
  const addCustomSkill = () => {
    const newSkill = search.trim();

    if (!newSkill) return;

    setSelectedSkill(newSkill);
    setSuggestionsOpen(false);
  };

  // CLEAR SEARCH
  const clearSearch = () => {
    setSearch("");
    setSelectedSkill("");
    setSuggestionsOpen(false);
  };

  return (
    <div className="skills-page">

      {/* HERO AND SEARCH */}
      <section className="skills-hero">
        <div className="skills-hero-content">
          <p className="section-label">FIND A SKILL</p>

          <h1>
            What would you like to
            <br />
            <span>learn or teach?</span>
          </h1>

          <p>
            Explore skills, share your knowledge, and connect
            with learners and teachers through TRUEQUE.
          </p>

          <div className="skill-search-wrapper">
            <div className="skill-search-box">
              <input
                type="text"
                placeholder="Search any skill..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSuggestionsOpen(true);
                  setSelectedSkill("");
                }}
                onFocus={() => setSuggestionsOpen(true)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    filteredSkills.length > 0
                  ) {
                    chooseSuggestion(filteredSkills[0]);
                  }

                  if (e.key === "Escape") {
                    setSuggestionsOpen(false);
                  }
                }}
              />

              <button
                type="button"
                onClick={() => setSuggestionsOpen(true)}
              >
                Search
              </button>

              <button
                type="button"
                className="skill-clear-button"
                onClick={clearSearch}
              >
                Clear
              </button>
            </div>

            {/* SEARCH SUGGESTIONS */}
            {suggestionsOpen && search.trim() !== "" && (
              <div className="skill-suggestions">
                {filteredSkills.length > 0 ? (
                  filteredSkills.slice(0, 8).map((skill) => (
                    <button
                      type="button"
                      className="skill-suggestion-item"
                      key={skill}
                      onClick={() => chooseSuggestion(skill)}
                    >
                      <span>🔍</span>
                      {skill}
                    </button>
                  ))
                ) : (
                  <p className="no-suggestion">
                    No existing skill found. You can add your own.
                  </p>
                )}

                {!skillList.some(
                  (skill) =>
                    skill.toLowerCase() ===
                    search.trim().toLowerCase()
                ) && (
                  <button
                    type="button"
                    className="add-custom-skill"
                    onClick={addCustomSkill}
                  >
                    + Add "{search.trim()}" as a new skill
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <MatchAgent onSent={loadMatches} />

      {/* STUDENT COUNTS */}
      <section className="skill-stat-section">
        <div className="skill-stat-card">
          <strong>{learningSkills.length}</strong>
          <p>Skills Learning</p>
        </div>

        <div className="skill-stat-card">
          <strong>{teachingSkills.length}</strong>
          <p>Skills Teaching</p>
        </div>

        <div className="skill-stat-card">
          <strong>
            {realMatches.filter(
              (m) => m.status === "accepted"
            ).length}
          </strong>
          <p>My Matches</p>
        </div>

        <div className="skill-stat-card">
          <strong>{verifiedSkills.length}</strong>
          <p>Verified Skills</p>
        </div>
      </section>

      {/* SELECTED SKILL ACTIONS */}
      {selectedSkill && (
        <section className="selected-skill-section">
          <h2>{selectedSkill}</h2>
          <p>What would you like to do with this skill?</p>

          <div className="selected-skill-actions">
            <button
              onClick={() => addLearningSkill(selectedSkill)}
            >
              + Learn
            </button>

            <button
              onClick={() => addTeachingSkill(selectedSkill)}
            >
              + Teach
            </button>

            <button
              onClick={() => createMatch(selectedSkill)}
            >
              + Create Match
            </button>

            <Link to="/quiz">Verify Skill →</Link>
          </div>

          <button
            className="close-selected-skill"
            onClick={() => setSelectedSkill("")}
          >
            Close
          </button>
        </section>
      )}
            {/* EXPLORE ALL SKILLS */}
      <section className="explore-skills-section">
        <div className="explore-heading">
          <div>
            <p className="section-label">AVAILABLE SKILLS</p>
            <h2>Explore All Skills</h2>
            <p>
              Select any skill to learn, teach or find a match.
            </p>
          </div>
        </div>

        {/* SKILL FILTERS */}
        <div className="skill-filter-section">
          <div className="skill-filter-group">
            <label>Filter by Category</label>

            <select
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value)
              }
            >
              <option value="All">All Categories</option>
              <option value="Programming">Programming</option>
              <option value="Design">Design</option>
              <option value="Data">Data & Technology</option>
              <option value="Business">Business</option>
              <option value="Other">Other Skills</option>
            </select>
          </div>

          <div className="skill-filter-group">
            <label>Filter by Skill Type</label>

            <select
              value={skillType}
              onChange={(e) =>
                setSkillType(e.target.value)
              }
            >
              <option value="All">All Skills</option>
              <option value="Learning">My Learning Skills</option>
              <option value="Teaching">My Teaching Skills</option>
            </select>
          </div>

          <button
            type="button"
            className="reset-skill-filter"
            onClick={() => {
              setSelectedCategory("All");
              setSkillType("All");
              setSearch("");
              setSelectedSkill("");
              setSuggestionsOpen(false);
            }}
          >
            Reset Filters
          </button>
        </div>

        {/* SKILL CARDS: DISPLAY ONLY AFTER SEARCH */}
        <div className="professional-skills-grid">
          {!search.trim() ? (
            <p className="no-filtered-skills">
              Search for a skill to see results.
            </p>
          ) : filteredSkills.length > 0 ? (
            filteredSkills.map((skill, index) => (
              <div
                className="professional-skill-card"
                key={skill}
              >
                <div className="professional-skill-icon">
                  {index % 2 === 0 ? "</>" : "✦"}
                </div>

                <div className="professional-skill-content">
                  <h3>{skill}</h3>

                  <p>
                    Learn, teach and exchange knowledge in {skill}.
                  </p>

                  <div className="skill-card-actions">
                    <button
                      onClick={() => addLearningSkill(skill)}
                    >
                      Learn
                    </button>

                    <button
                      onClick={() => addTeachingSkill(skill)}
                    >
                      Teach
                    </button>

                    <button
                      onClick={() => createMatch(skill)}
                    >
                      Create Match
                    </button>
                  </div>

                  <Link
                    to="/quiz"
                    className="skill-card-button"
                  >
                    Verify Skill →
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <p className="no-filtered-skills">
              No skills found. Try another search or category.
            </p>
          )}
        </div>
      </section>

      {/* REAL MATCHES FROM BACKEND */}
      <section className="my-skills-section">
        <div className="my-skills-column">
          <h2>Suggested Matches</h2>

          {suggested.length === 0 ? (
            <p>
              No matches yet. Add skills you teach and want to learn.
            </p>
          ) : (
            [...suggested]
              .sort(
                (a, b) =>
                  (aiRank[matchKey(a)]?.rank ?? 999) -
                  (aiRank[matchKey(b)]?.rank ?? 999)
              )
              .map((m) => {
                const existing = existingMatch(m);
                const trust = trustById[m.other_user_id];
                const reason = aiRank[matchKey(m)]?.reason;

                return (
                  <div
                    className="my-skill-item"
                    key={matchKey(m)}
                  >
                    <span>
                      {m.other_user} teaches {m.their_skill},
                      wants {m.my_skill}

                      {reason && (
                        <small style={{ display: "block" }}>
                          ✨ {reason}
                        </small>
                      )}

                      {trust && (
                        <small style={{ display: "block" }}>
                          Trust score: {trust.trust_score}

                          {trust.review_count > 0
                            ? ` · ★ ${Number(
                                trust.average_rating
                              ).toFixed(1)} (${trust.review_count})`
                            : " · New member, no reviews yet"}
                        </small>
                      )}
                    </span>

                    {existing ? (
                      <span>
                        {existing.status === "accepted"
                          ? "Matched"
                          : "Requested"}
                      </span>
                    ) : (
                      <button onClick={() => sendRequest(m)}>
                        Send Request
                      </button>
                    )}
                  </div>
                );
              })
          )}
        </div>

        <div className="my-skills-column">
          <h2>My Match Requests</h2>

          {realMatches.length === 0 ? (
            <p>No match requests yet.</p>
          ) : (
            realMatches.map((m) => (
              <div className="my-skill-item" key={m.id}>
                <span>
                  {m.user1_username} ↔ {m.user2_username} ({m.status})
                </span>

                {m.status === "pending" &&
                  me &&
                  m.user2 === me.id && (
                    <>
                      <button
                        onClick={() =>
                          respondToMatch(m.id, "accept")
                        }
                      >
                        Accept
                      </button>

                      <button
                        onClick={() =>
                          respondToMatch(m.id, "reject")
                        }
                      >
                        Reject
                      </button>
                    </>
                  )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* SELECTED LEARNING AND TEACHING SKILLS */}
      <section className="my-skills-section">
        <div className="my-skills-column">
          <h2>My Learning Skills</h2>

          {learningSkills.length === 0 ? (
            <p>
              You have not selected any learning skills yet.
            </p>
          ) : (
            learningSkills.map((skill) => (
              <div className="my-skill-item" key={skill}>
                <span>
                  {skill}
                  {verifiedSkills.includes(skill) && " ✓ Verified"}
                </span>

                <button
                  onClick={() =>
                    removeSkill(skill, "wanting")
                  }
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        <div className="my-skills-column">
          <h2>My Teaching Skills</h2>

          {teachingSkills.length === 0 ? (
            <p>
              You have not selected any teaching skills yet.
            </p>
          ) : (
            teachingSkills.map((skill) => (
              <div className="my-skill-item" key={skill}>
                <span>
                  {skill}
                  {verifiedSkills.includes(skill) && " ✓ Verified"}
                </span>

                <button
                  onClick={() =>
                    removeSkill(skill, "offering")
                  }
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default Matching;
