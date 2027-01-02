import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import MatchAgent from "./MatchAgent";

const skillList = [
  "Full Stack Developer", "Full Stack Web Development",
  "Full Stack JavaScript", "MERN Stack Development",
  "MEAN Stack Development", "Frontend Development",
  "Backend Development", "Web Development", "HTML", "CSS",
  "JavaScript", "React.js", "Angular", "Vue.js", "Node.js",
  "Express.js", "Python", "Java", "C Programming",
  "C++ Programming", "Data Structures", "Software Development",
  "Mobile App Development", "Android Development",
  "iOS Development", "UI/UX Design", "Graphic Design",
  "Figma", "Canva", "Adobe Photoshop", "Photography",
  "Video Editing", "Digital Marketing", "Social Media Marketing",
  "SEO", "Content Writing", "Communication Skills",
  "Public Speaking", "English Speaking", "Leadership",
  "Problem Solving", "Data Analytics", "Data Science",
  "Machine Learning", "Artificial Intelligence", "Deep Learning",
  "SQL", "MySQL", "MongoDB", "Database Management",
  "Cloud Computing", "AWS", "Microsoft Azure", "Cybersecurity",
  "Ethical Hacking", "Excel", "Power BI", "Tableau",
  "Python for Data Science", "Teaching", "Mathematics",
  "Accounting", "Business Management",
];

const getSavedData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const matchKey = (match) =>
  `${match.my_userskill_id}-${match.their_userskill_id}`;

function Matching() {
  const [search, setSearch] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const [learningSkills, setLearningSkills] = useState([]);
  const [teachingSkills, setTeachingSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [verifiedSkills, setVerifiedSkills] = useState([]);

  const [matches, setMatches] = useState(() =>
    getSavedData("truequeMatches")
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

  // LOAD AI MATCH RANKING
  useEffect(() => {
    if (!suggestedKeys) {
      setAiRank({});
      return;
    }

    let cancelled = false;

    apiFetch("/matches/matches/recommend_matches/")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (cancelled) return;

        setAiRank(
          Object.fromEntries(
            data.map((item, index) => [
              matchKey(item),
              { rank: index, reason: item.reason },
            ])
          )
        );
      })
      .catch((err) => {
        console.warn("Could not load AI ranking:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [suggestedKeys]);

  // LOAD MATCHES
  const loadMatches = async () => {
    try {
      const [meRes, matchesRes, suggestionsRes] = await Promise.all([
        apiFetch("/auth/me/"),
        apiFetch("/matches/matches/"),
        apiFetch("/matches/matches/find_matches/"),
      ]);

      if (meRes.ok) setMe(await meRes.json());

      if (matchesRes.ok) {
        const data = await matchesRes.json();
        setRealMatches(Array.isArray(data) ? data : data.results || []);
      }

      if (suggestionsRes.ok) {
        const data = await suggestionsRes.json();
        const list = data.direct_matches || [];
        setSuggested(list);

        const ids = [...new Set(list.map((item) => item.other_user_id))];

        const trustEntries = await Promise.all(
          ids.map(async (id) => {
            try {
              const res = await apiFetch(`/matches/reviews/trust/${id}/`);
              return [id, res.ok ? await res.json() : null];
            } catch {
              return [id, null];
            }
          })
        );

        setTrustById(Object.fromEntries(trustEntries));
      }
    } catch (err) {
      console.warn("Could not load matches:", err);
    }
  };

  // LOAD USER SKILLS
  const loadSkills = async () => {
    try {
      const [userRes, skillsRes] = await Promise.all([
        apiFetch("/skills/user-skills/"),
        apiFetch("/skills/skills/"),
      ]);

      if (!userRes.ok || !skillsRes.ok) return;

      const userData = await userRes.json();
      const skillsData = await skillsRes.json();

      const userList = Array.isArray(userData)
        ? userData
        : userData.results || [];

      const skillsList = Array.isArray(skillsData)
        ? skillsData
        : skillsData.results || [];

      const nameById = Object.fromEntries(
        skillsList.map((skill) => [skill.id, skill.name])
      );

      const namedSkills = userList
        .map((item) => {
          const skillObject =
            typeof item.skill === "object" && item.skill !== null;

          return {
            id: item.id,
            type: item.skill_type,
            verified: item.is_verified,
            name:
              item.skill_name ||
              (skillObject ? item.skill.name : nameById[item.skill]),
          };
        })
        .filter((item) => item.name);

      setUserSkills(namedSkills);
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
      setVerifiedSkills(
        namedSkills
          .filter((item) => item.verified)
          .map((item) => item.name)
      );
    } catch (err) {
      console.warn("Could not load skills:", err);
    }
  };

  useEffect(() => {
    loadMatches();
    loadSkills();
  }, []);

  // REMOVE A USER SKILL
  const removeSkill = async (name, type) => {
    const target = userSkills.find(
      (item) => item.name === name && item.type === type
    );

    if (!target) return;

    try {
      const res = await apiFetch(`/skills/user-skills/${target.id}/`, {
        method: "DELETE",
      });

      if (!res.ok) {
        alert("Could not remove the skill.");
        return;
      }

      await loadSkills();
      await loadMatches();
    } catch {
      alert("Could not reach the server.");
    }
  };

  // RESPOND TO MATCH REQUEST
  const respondToMatch = async (id, action) => {
    try {
      const res = await apiFetch(`/matches/matches/${id}/${action}/`, {
        method: "POST",
      });

      if (!res.ok) {
        alert("Could not update the match request.");
        return;
      }

      await loadMatches();
    } catch {
      alert("Could not reach the server.");
    }
  };

  // SEND MATCH REQUEST
  const sendRequest = async (match) => {
    try {
      const res = await apiFetch("/matches/matches/", {
        method: "POST",
        body: JSON.stringify({
          user2: match.other_user_id,
          user1_skill: match.my_userskill_id,
          user2_skill: match.their_userskill_id,
        }),
      });

      if (!res.ok) {
        alert("Could not send the request.");
        return;
      }

      await loadMatches();
    } catch {
      alert("Could not reach the server.");
    }
  };

  const existingMatch = (match) =>
    realMatches.find(
      (item) =>
        (item.user1 === match.other_user_id ||
          item.user2 === match.other_user_id) &&
        item.status !== "rejected"
    );

  // SAVE LOCAL MATCH DATA
  useEffect(() => {
    localStorage.setItem("truequeMatches", JSON.stringify(matches));
  }, [matches]);

  // GET SKILL CATEGORY
  const getSkillCategory = (skill) => {
    const categories = {
      Programming: [
        "Full Stack", "Frontend", "Backend", "Web Development",
        "HTML", "CSS", "JavaScript", "React", "Angular", "Vue",
        "Node", "Express", "Python", "Java", "C Programming",
        "C++", "Software Development", "Mobile App", "Android",
        "iOS", "Data Structures", "SQL", "MySQL", "MongoDB",
      ],
      Design: [
        "UI/UX", "Graphic Design", "Figma", "Canva",
        "Photoshop", "Photography", "Video Editing",
      ],
      Business: [
        "Digital Marketing", "Social Media", "SEO",
        "Content Writing", "Accounting", "Business Management",
        "Excel", "Leadership",
      ],
      Data: [
        "Data Analytics", "Data Science", "Machine Learning",
        "Artificial Intelligence", "Deep Learning", "Power BI",
        "Tableau", "Database Management", "Cloud Computing",
        "AWS", "Microsoft Azure", "Cybersecurity", "Ethical Hacking",
      ],
      Other: [
        "Communication Skills", "Public Speaking", "English Speaking",
        "Problem Solving", "Teaching", "Mathematics",
      ],
    };

    for (const [category, items] of Object.entries(categories)) {
      if (
        items.some((item) =>
          skill.toLowerCase().includes(item.toLowerCase())
        )
      ) {
        return category;
      }
    }

    return "Other";
  };

  // FILTER SKILLS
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
          (skillType === "Learning" && learningSkills.includes(skill)) ||
          (skillType === "Teaching" && teachingSkills.includes(skill));

        return matchesSearch && matchesCategory && matchesType;
      })
    : [];

  // SAVE SKILL TO BACKEND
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

      const listRes = await apiFetch("/skills/skills/");
      if (!listRes.ok) throw new Error("Could not load skills");

      const listData = await listRes.json();
      const allSkills = Array.isArray(listData)
        ? listData
        : listData.results || [];

      let skill = allSkills.find(
        (item) =>
          item.name.toLowerCase() === skillName.toLowerCase()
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

        if (!createRes.ok) throw new Error("Could not create skill");
        skill = await createRes.json();
      }

      const saveRes = await apiFetch("/skills/user-skills/", {
        method: "POST",
        body: JSON.stringify({
          skill: skill.id,
          proficiency: type === "wanting" ? "beginner" : "intermediate",
          skill_type: type,
        }),
      });

      if (!saveRes.ok) throw new Error("Could not save user skill");

      await loadSkills();
      await loadMatches();
    } catch (err) {
      console.warn("Could not save skill:", err);
      alert("Could not save the skill. Please try again.");
    }
  };

  const addLearningSkill = (skill) => {
    if (!learningSkills.includes(skill)) {
      saveToBackend(skill, "wanting");
    }
    setSelectedSkill(skill);
  };

  const addTeachingSkill = (skill) => {
    if (!teachingSkills.includes(skill)) {
      saveToBackend(skill, "offering");
    }
    setSelectedSkill(skill);
  };

  const createMatch = (skill) => {
    setMatches((previous) =>
      previous.includes(skill) ? previous : [...previous, skill]
    );
    setSelectedSkill(skill);
  };

  const chooseSuggestion = (skill) => {
    setSearch(skill);
    setSelectedSkill(skill);
    setSuggestionsOpen(false);
  };

  const addCustomSkill = () => {
    const newSkill = search.trim();
    if (!newSkill) return;

    setSelectedSkill(newSkill);
    setSuggestionsOpen(false);
  };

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
                  if (e.key === "Enter" && filteredSkills.length > 0) {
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
                    skill.toLowerCase() === search.trim().toLowerCase()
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

      {/* SKILL STATISTICS */}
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
            {realMatches.filter((item) => item.status === "accepted").length}
          </strong>
          <p>My Matches</p>
        </div>

        <div className="skill-stat-card">
          <strong>{verifiedSkills.length}</strong>
          <p>Verified Skills</p>
        </div>
      </section>

      {/* SELECTED SKILL ACTIONS - FOR CUSTOM SKILLS */}
      {selectedSkill && (
        <section className="selected-skill-section">
          <h2>{selectedSkill}</h2>
          <p>What would you like to do with this skill?</p>

          <div className="selected-skill-actions">
            <button
              type="button"
              onClick={() => addLearningSkill(selectedSkill)}
            >
              + Learn
            </button>

            <button
              type="button"
              onClick={() => addTeachingSkill(selectedSkill)}
            >
              + Teach
            </button>

            <button
              type="button"
              onClick={() => createMatch(selectedSkill)}
            >
              + Create Match
            </button>

            <Link to="/quiz">Verify Skill →</Link>
          </div>

          <button
            type="button"
            className="close-selected-skill"
            onClick={() => setSelectedSkill("")}
          >
            Close
          </button>
        </section>
      )}

      {/* EXPLORE SKILLS */}
      <section className="explore-skills-section">
        <div className="explore-heading">
          <div>
            <p className="section-label">AVAILABLE SKILLS</p>
            <h2>Explore All Skills</h2>
            <p>Search and filter skills to find what you need.</p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="skill-filter-section">
          <div className="skill-filter-group">
            <label>Filter by Category</label>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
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
              onChange={(e) => setSkillType(e.target.value)}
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

        {/* SEARCH RESULTS */}
        <div className="professional-skills-grid">
          {!search.trim() ? (
            <p className="no-filtered-skills">
              Search for a skill to see results.
            </p>
          ) : filteredSkills.length > 0 ? (
            filteredSkills.map((skill, index) => (
              <div className="professional-skill-card" key={skill}>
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
                      type="button"
                      onClick={() => addLearningSkill(skill)}
                    >
                      Learn
                    </button>

                    <button
                      type="button"
                      onClick={() => addTeachingSkill(skill)}
                    >
                      Teach
                    </button>

                    <button
                      type="button"
                      onClick={() => createMatch(skill)}
                    >
                      Create Match
                    </button>
                  </div>

                  <Link to="/quiz" className="skill-card-button">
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

      {/* MATCHES AND REQUESTS */}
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
              .map((match) => {
                const existing = existingMatch(match);
                const trust = trustById[match.other_user_id];
                const reason = aiRank[matchKey(match)]?.reason;

                return (
                  <div
                    className="my-skill-item"
                    key={matchKey(match)}
                  >
                    <span>
                      {match.other_user} teaches {match.their_skill},
                      wants {match.my_skill}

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
                      <button
                        type="button"
                        onClick={() => sendRequest(match)}
                      >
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
            realMatches.map((match) => (
              <div className="my-skill-item" key={match.id}>
                <span>
                  {match.user1_username} ↔ {match.user2_username} (
                  {match.status})
                </span>

                {match.status === "pending" &&
                  me &&
                  match.user2 === me.id && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          respondToMatch(match.id, "accept")
                        }
                      >
                        Accept
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          respondToMatch(match.id, "reject")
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

      {/* MY LEARNING AND TEACHING SKILLS */}
      <section className="my-skills-section">
        <div className="my-skills-column">
          <h2>My Learning Skills</h2>

          {learningSkills.length === 0 ? (
            <p>You have not selected any learning skills yet.</p>
          ) : (
            learningSkills.map((skill) => (
              <div className="my-skill-item" key={skill}>
                <span>
                  {skill}
                  {verifiedSkills.includes(skill) && " ✓ Verified"}
                </span>

                <button
                  type="button"
                  onClick={() => removeSkill(skill, "wanting")}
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
            <p>You have not selected any teaching skills yet.</p>
          ) : (
            teachingSkills.map((skill) => (
              <div className="my-skill-item" key={skill}>
                <span>
                  {skill}
                  {verifiedSkills.includes(skill) && " ✓ Verified"}
                </span>

                <button
                  type="button"
                  onClick={() => removeSkill(skill, "offering")}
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