
import "./App.css";

function App() {
  return (
    <div className="app">
      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="logo">TRUEQUE</a>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#how">How It Works</a>
        </nav>

        <div className="nav-buttons">
          <a href="/login" className="login-btn">Login</a>
          <a href="/register" className="signup-btn">Sign Up</a>
        </div>
      </header>

      {/* HERO SECTION */}
      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO TRUEQUE</p>

            <h1>
              Learn Skills.
              <br />
              <span>Share Knowledge.</span>
              <br />
              Grow Together.
            </h1>

            <p className="hero-description">
              TRUEQUE is a skill exchange platform where people
              teach what they know and learn something new
              from others.
            </p>

            <div className="hero-actions">
              <a href="/register" className="primary-btn">
                Get Started →
              </a>
              <a href="#about" className="secondary-btn">
                Explore More
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <h3>Learn</h3>
                <p>New Skills</p>
              </div>
              <div>
                <h3>Teach</h3>
                <p>Your Talent</p>
              </div>
              <div>
                <h3>Grow</h3>
                <p>Together</p>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-circle">
              <div className="visual-icon">✦</div>
              <h2>Knowledge</h2>
              <p>Has no limits</p>
            </div>
            <div className="floating-card card-one">
              <span>💡</span>
              Learn Something New
            </div>
            <div className="floating-card card-two">
              <span>🎓</span>
              Share Your Skills
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">
          <p className="eyebrow">ABOUT OUR PLATFORM</p>
          <h2>Exchange Skills, Not Money.</h2>
          <p>
            TRUEQUE connects learners and teachers through
            mutual skill exchange. Everyone has something
            valuable to teach and something new to learn.
          </p>
        </section>

        {/* FEATURES */}
        <section className="features-section" id="skills">
          <p className="eyebrow">WHAT YOU CAN DO</p>
          <h2>Explore TRUEQUE Features</h2>

          <div className="feature-grid">
            <div className="feature-card">
              <span>📚</span>
              <h3>Learn Skills</h3>
              <p>Discover new skills from other people.</p>
            </div>

            <div className="feature-card">
              <span>👩‍🏫</span>
              <h3>Teach Skills</h3>
              <p>Share your knowledge with learners.</p>
            </div>

            <div className="feature-card">
              <span>🤝</span>
              <h3>Find Matches</h3>
              <p>Connect with people who match your interests.</p>
            </div>

            <div className="feature-card">
              <span>📅</span>
              <h3>Book Sessions</h3>
              <p>Arrange learning and teaching sessions.</p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how">
          <p className="eyebrow">SIMPLE PROCESS</p>
          <h2>How TRUEQUE Works</h2>

          <div className="steps">
            <div className="step">
              <span>01</span>
              <h3>Create Account</h3>
              <p>Register and build your profile.</p>
            </div>

            <div className="step">
              <span>02</span>
              <h3>Select Skills</h3>
              <p>Choose what you want to learn or teach.</p>
            </div>

            <div className="step">
              <span>03</span>
              <h3>Find Matches</h3>
              <p>Connect with suitable people.</p>
            </div>

            <div className="step">
              <span>04</span>
              <h3>Exchange Skills</h3>
              <p>Start learning and sharing knowledge.</p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="cta-section">
          <h2>Ready to Exchange Your Skills?</h2>
          <p>Start your learning journey with TRUEQUE.</p>
          <a href="/register" className="primary-btn">
            Join TRUEQUE →
          </a>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <h2>TRUEQUE</h2>
        <p>Learn • Teach • Grow Together</p>
        <p>© 2026 TRUEQUE. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default App;
