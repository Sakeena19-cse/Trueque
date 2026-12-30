
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import heroImage from "../assets/trueque-hero.png";

function Home() {
  return (
    <div className="trueque-home">

      {/* HERO SECTION */}
      <section className="home-hero">
        <img
          src={heroImage}
          alt="Students learning and sharing skills"
          className="home-hero-image"
        />

        <div className="home-hero-overlay"></div>

        <div className="home-hero-content">
          <p className="home-hero-small">
            WELCOME TO TRUEQUE
          </p>

          <h1>
            Learn Skills.
            <br />
            Share Knowledge.
            <br />
            Grow Together.
          </h1>

          <p className="home-hero-description">
            TRUEQUE is a student skill-sharing platform where
            learners can exchange knowledge, connect with others,
            and improve their skills through collaborative learning.
          </p>

          <div className="home-hero-buttons">
            <Link to="/register" className="home-primary-button">
              Get Started
            </Link>

            <Link to="/matching" className="home-secondary-button">
              Explore Skills
            </Link>
          </div>
        </div>
      </section>

      {/* WELCOME SECTION */}
      <section className="welcome-section">
        <div className="welcome-container">
          <p className="home-section-label">ABOUT TRUEQUE</p>

          <h2>Knowledge Grows When It Is Shared</h2>

          <p className="welcome-description">
            TRUEQUE creates a collaborative learning environment
            where students can teach what they know and learn
            something new from others.
          </p>

          <div className="purpose-grid">
            <div className="purpose-card">
              <span className="purpose-number">01</span>
              <div className="purpose-icon">📚</div>
              <h3>Learn Something New</h3>
              <p>
                Discover new skills and improve your knowledge
                through peer learning.
              </p>
              <span>Start Learning →</span>
            </div>

            <div className="purpose-card">
              <span className="purpose-number">02</span>
              <div className="purpose-icon">🤝</div>
              <h3>Share Your Knowledge</h3>
              <p>
                Teach others the skills and knowledge you
                already have.
              </p>
              <span>Share Skills →</span>
            </div>

            <div className="purpose-card">
              <span className="purpose-number">03</span>
              <div className="purpose-icon">🌱</div>
              <h3>Grow Together</h3>
              <p>
                Connect with students and build knowledge
                through collaboration.
              </p>
              <span>Explore More →</span>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS SECTION */}
      <section className="home-skills-section">
        <div className="home-section-heading">
          <div>
            <p className="home-section-label">DISCOVER SKILLS</p>
            <h2>Explore Popular Skills</h2>
            <p>
              Find skills that interest you and begin your learning journey.
            </p>
          </div>

          <Link to="/matching" className="section-link">
            View All Skills →
          </Link>
        </div>

        <div className="home-skill-grid">
          <div className="home-skill-card">
            <div className="skill-image skill-programming">💻</div>
            <div className="skill-card-content">
              <p className="skill-category">TECHNOLOGY</p>
              <h3>Programming</h3>
              <p>
                Learn programming concepts and improve your coding skills.
              </p>
              <Link to="/matching">Explore Skill →</Link>
            </div>
          </div>

          <div className="home-skill-card">
            <div className="skill-image skill-web">🌐</div>
            <div className="skill-card-content">
              <p className="skill-category">DEVELOPMENT</p>
              <h3>Web Development</h3>
              <p>
                Explore website design and front-end development skills.
              </p>
              <Link to="/matching">Explore Skill →</Link>
            </div>
          </div>

          <div className="home-skill-card">
            <div className="skill-image skill-design">🎨</div>
            <div className="skill-card-content">
              <p className="skill-category">CREATIVITY</p>
              <h3>Graphic Design</h3>
              <p>
                Learn creative design concepts and visual communication.
              </p>
              <Link to="/matching">Explore Skill →</Link>
            </div>
          </div>

          <div className="home-skill-card">
            <div className="skill-image skill-photo">📷</div>
            <div className="skill-card-content">
              <p className="skill-category">CREATIVE SKILLS</p>
              <h3>Photography</h3>
              <p>
                Discover photography techniques and creative composition.
              </p>
              <Link to="/matching">Explore Skill →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section">
        <div className="features-heading">
          <p className="home-section-label">OUR PLATFORM</p>
          <h2>What You Can Do With TRUEQUE</h2>
          <p>
            Connect, learn, teach, and improve your skills
            through the TRUEQUE platform.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-number">01</span>
            <div className="feature-icon">🔍</div>
            <h3>Skill Matching</h3>
            <p>
              Find students who can teach the skills you want to learn.
            </p>
            <Link to="/matching">Explore →</Link>
          </div>

          <div className="feature-card">
            <span className="feature-number">02</span>
            <div className="feature-icon">📅</div>
            <h3>Session Booking</h3>
            <p>
              Arrange learning sessions with your matched students.
            </p>
            <Link to="/session">Explore →</Link>
          </div>

          <div className="feature-card">
            <span className="feature-number">03</span>
            <div className="feature-icon">📝</div>
            <h3>Skill Verification</h3>
            <p>
              Test your knowledge through skill-related quizzes.
            </p>
            <Link to="/quiz">Explore →</Link>
          </div>

          <div className="feature-card">
            <span className="feature-number">04</span>
            <div className="feature-icon">⭐</div>
            <h3>Reviews</h3>
            <p>
              Share feedback about your learning experience.
            </p>
            <Link to="/dashboard">Explore →</Link>
          </div>
        </div>
      </section>

      {/* PROMO SECTION */}
      <section className="home-promo">
        <div className="home-promo-overlay"></div>

        <div className="home-promo-content">
          <p className="home-section-label">LEARN BY SHARING</p>

          <h2>
            Your Knowledge Can Make a Difference
          </h2>

          <p>
            Everyone has something to teach and something to learn.
            Join TRUEQUE and make learning a shared experience.
          </p>

          <Link to="/register" className="home-primary-button">
            Join TRUEQUE
          </Link>
        </div>
      </section>

      {/* WHY TRUEQUE SECTION */}
      <section className="why-trueque-section">
        <div className="why-trueque-content">
          <p className="home-section-label">WHY TRUEQUE?</p>

          <h2>
            A Better Way to Learn Together
          </h2>

          <p>
            TRUEQUE encourages students to exchange knowledge
            instead of learning alone. It provides an opportunity
            to connect with peers, share skills, and develop
            practical knowledge.
          </p>

          <Link to="/register" className="home-primary-button">
            Become a Member
          </Link>
        </div>

        <div className="why-trueque-visual">
          <div className="why-visual-card">
            <div className="visual-icon">🎓</div>
            <h3>Peer-to-Peer Learning</h3>
            <p>
              Learn directly from fellow students.
            </p>
          </div>

          <div className="why-visual-card visual-card-two">
            <div className="visual-icon">🤝</div>
            <h3>Knowledge Exchange</h3>
            <p>
              Share your abilities and learn from others.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="how-section">
        <div className="how-heading">
          <p className="home-section-label">SIMPLE PROCESS</p>
          <h2>How TRUEQUE Works</h2>
          <p>
            Begin your skill-sharing journey with these simple steps.
          </p>
        </div>

        <div className="how-grid">
          <div className="how-step">
            <span>01</span>
            <h3>Create Account</h3>
            <p>
              Register and create your student profile.
            </p>
          </div>

          <div className="how-line"></div>

          <div className="how-step">
            <span>02</span>
            <h3>Select Skills</h3>
            <p>
              Choose the skills you want to learn or teach.
            </p>
          </div>

          <div className="how-line"></div>

          <div className="how-step">
            <span>03</span>
            <h3>Find Matches</h3>
            <p>
              Connect with students who share your interests.
            </p>
          </div>

          <div className="how-line"></div>

          <div className="how-step">
            <span>04</span>
            <h3>Start Learning</h3>
            <p>
              Arrange sessions and exchange knowledge.
            </p>
          </div>
        </div>
      </section>

      {/* EXPLORE SECTION */}
      <section className="explore-section">
        <div className="explore-content">
          <p className="home-section-label">GET STARTED</p>
          <h2>Explore Your Learning Journey</h2>
          <p>
            Take the next step towards discovering skills,
            connecting with students, and sharing knowledge.
          </p>

          <Link to="/matching" className="explore-button">
            Explore Now →
          </Link>
        </div>

        <div className="explore-cards">
          <div className="explore-card">
            <span>👤</span>
            <h3>Profile</h3>
            <p>Manage your student profile.</p>
          </div>

          <div className="explore-card">
            <span>💬</span>
            <h3>Connect</h3>
            <p>Discover other learners.</p>
          </div>

          <div className="explore-card">
            <span>📖</span>
            <h3>Learn</h3>
            <p>Build your knowledge.</p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="final-cta">
        <div>
          <p className="home-section-label">YOUR JOURNEY STARTS HERE</p>

          <h2>
            Ready to Learn and Share?
          </h2>

          <p>
            Join TRUEQUE and become part of a collaborative
            student learning community.
          </p>
        </div>

        <div className="final-cta-buttons">
          <Link to="/register" className="final-primary-button">
            Get Started
          </Link>

          <Link to="/login" className="final-secondary-button">
            Login
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Home;
