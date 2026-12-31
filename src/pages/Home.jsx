
import React from "react";
import { Link } from "react-router-dom";
import heroImage from "../assets/trueque-hero.png";

const purposes = [
  {
    number: "01",
    icon: "📚",
    title: "Learn Something New",
    description: "Discover new skills and improve your knowledge through peer learning.",
    link: "Start Learning",
  },
  {
    number: "02",
    icon: "🤝",
    title: "Share Your Knowledge",
    description: "Teach others the skills and knowledge you already have.",
    link: "Share Skills",
  },
  {
    number: "03",
    icon: "🌱",
    title: "Grow Together",
    description: "Connect with students and build knowledge through collaboration.",
    link: "Explore More",
  },
];

const skills = [
  {
    icon: "💻",
    category: "TECHNOLOGY",
    title: "Programming",
    description: "Learn programming concepts and improve your coding skills.",
  },
  {
    icon: "🌐",
    category: "DEVELOPMENT",
    title: "Web Development",
    description: "Explore website design and front-end development skills.",
  },
  {
    icon: "🎨",
    category: "CREATIVITY",
    title: "Graphic Design",
    description: "Learn creative design concepts and visual communication.",
  },
  {
    icon: "📷",
    category: "CREATIVE SKILLS",
    title: "Photography",
    description: "Discover photography techniques and creative composition.",
  },
];

const features = [
  {
    number: "01",
    icon: "🔍",
    title: "Skill Matching",
    description: "Find students who can teach the skills you want to learn.",
    link: "/matching",
  },
  {
    number: "02",
    icon: "📅",
    title: "Session Booking",
    description: "Arrange learning sessions with your matched students.",
    link: "/session",
  },
  {
    number: "03",
    icon: "📝",
    title: "Skill Verification",
    description: "Test your knowledge through skill-related quizzes.",
    link: "/quiz",
  },
  {
    number: "04",
    icon: "⭐",
    title: "Reviews",
    description: "Share feedback about your learning experience.",
    link: "/dashboard",
  },
];

const steps = [
  {
    number: "01",
    title: "Create Account",
    description: "Register and create your student profile.",
  },
  {
    number: "02",
    title: "Select Skills",
    description: "Choose the skills you want to learn or teach.",
  },
  {
    number: "03",
    title: "Find Matches",
    description: "Connect with students who share your interests.",
  },
  {
    number: "04",
    title: "Start Learning",
    description: "Arrange sessions and exchange knowledge.",
  },
];

const sectionLabel =
  "mb-3 text-xs font-bold tracking-[0.22em] text-[#A85C76]";

const primaryButton =
  "inline-flex items-center justify-center rounded-lg bg-[#6D1835] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#6D1835]/15 transition duration-300 hover:-translate-y-1 hover:bg-[#351E28]";

const secondaryButton =
  "inline-flex items-center justify-center rounded-lg border border-white/60 px-7 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-white hover:text-[#6D1835]";

function Home() {
  return (
    <div className="overflow-hidden bg-[#FCF8F9] text-[#351E28]">

      {/* HERO */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden bg-[#351E28] lg:min-h-[720px]">
        <img
          src={heroImage}
          alt="Students learning and sharing skills"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#351E28]/95 via-[#351E28]/80 to-[#351E28]/25" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24 sm:px-10 lg:px-16">
          <div className="max-w-2xl">
            <p className="mb-6 text-xs font-bold tracking-[0.3em] text-[#F0B8C9]">
              WELCOME TO TRUEQUE
            </p>

            <h1 className="font-serif text-5xl font-bold leading-[1.12] text-white sm:text-6xl lg:text-7xl">
              Learn Skills.
              <br />
              Share Knowledge.
              <br />
              <span className="text-[#E5A6BB]">Grow Together.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/80 sm:text-lg">
              TRUEQUE is a student skill-sharing platform where
              learners can exchange knowledge, connect with others,
              and improve their skills through collaborative learning.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/register" className={primaryButton}>
                Get Started <span className="ml-2">→</span>
              </Link>

              <Link to="/matching" className={secondaryButton}>
                Explore Skills
              </Link>
            </div>

            <div className="mt-14 flex items-center gap-4 border-t border-white/20 pt-6">
              <div className="flex -space-x-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#351E28] bg-[#E8C6D1] text-sm">🎓</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#351E28] bg-[#F3DCE4] text-sm">📚</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#351E28] bg-[#C98598] text-sm">🤝</span>
              </div>
              <p className="text-sm text-white/75">
                Learn together. Share knowledge. Grow together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT TRUEQUE */}
      <section className="px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className={sectionLabel}>ABOUT TRUEQUE</p>
            <h2 className="font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Knowledge Grows When It Is Shared
            </h2>
            <p className="mt-5 leading-8 text-[#75636A]">
              TRUEQUE creates a collaborative learning environment
              where students can teach what they know and learn
              something new from others.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {purposes.map((item) => (
              <div
                key={item.number}
                className="group relative rounded-2xl border border-[#E8D5DC] bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-[#C98598] hover:shadow-xl hover:shadow-[#6D1835]/10"
              >
                <span className="absolute right-7 top-7 text-sm font-bold text-[#C98598]">
                  {item.number}
                </span>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4E8EC] text-2xl">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold">{item.title}</h3>
                <p className="mt-4 text-sm leading-7 text-[#75636A]">
                  {item.description}
                </p>
                <p className="mt-7 text-sm font-bold text-[#6D1835]">
                  {item.link} →
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR SKILLS */}
      <section className="bg-[#F4E8EC]/60 px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className={sectionLabel}>DISCOVER SKILLS</p>
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                Explore Popular Skills
              </h2>
              <p className="mt-4 text-[#75636A]">
                Find skills that interest you and begin your learning journey.
              </p>
            </div>

            <Link
              to="/matching"
              className="font-bold text-[#6D1835] transition hover:text-[#A85C76]"
            >
              View All Skills →
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((skill) => (
              <div
                key={skill.title}
                className="overflow-hidden rounded-2xl border border-[#E8D5DC] bg-white transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-[#6D1835]/10"
              >
                <div className="flex h-40 items-center justify-center bg-gradient-to-br from-[#6D1835] to-[#351E28] text-6xl">
                  {skill.icon}
                </div>
                <div className="p-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#A85C76]">
                    {skill.category}
                  </p>
                  <h3 className="mt-3 text-xl font-bold">{skill.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#75636A]">
                    {skill.description}
                  </p>
                  <Link
                    to="/matching"
                    className="mt-6 inline-block text-sm font-bold text-[#6D1835] hover:text-[#A85C76]"
                  >
                    Explore Skill →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM FEATURES */}
      <section className="px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className={sectionLabel}>OUR PLATFORM</p>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              What You Can Do With TRUEQUE
            </h2>
            <p className="mt-4 leading-7 text-[#75636A]">
              Connect, learn, teach, and improve your skills
              through the TRUEQUE platform.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-2xl border border-[#E8D5DC] bg-white p-7 transition duration-300 hover:border-[#C98598] hover:shadow-lg hover:shadow-[#6D1835]/10"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4E8EC] text-2xl">
                    {feature.icon}
                  </span>
                  <span className="text-sm font-bold text-[#C98598]">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-7 text-lg font-bold">{feature.title}</h3>
                <p className="mt-3 min-h-20 text-sm leading-7 text-[#75636A]">
                  {feature.description}
                </p>
                <Link
                  to={feature.link}
                  className="mt-5 inline-block text-sm font-bold text-[#6D1835] hover:text-[#A85C76]"
                >
                  Explore →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROMO */}
      <section className="relative overflow-hidden bg-[#351E28] px-6 py-24 text-center sm:px-10">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-bold tracking-[0.25em] text-[#E5A6BB]">
            LEARN BY SHARING
          </p>
          <h2 className="font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">
            Your Knowledge Can Make a Difference
          </h2>
          <p className="mx-auto mt-6 max-w-2xl leading-8 text-white/70">
            Everyone has something to teach and something to learn.
            Join TRUEQUE and make learning a shared experience.
          </p>
          <Link to="/register" className={`${primaryButton} mt-9`}>
            Join TRUEQUE →
          </Link>
        </div>
      </section>

      {/* WHY TRUEQUE */}
      <section className="px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <p className={sectionLabel}>WHY TRUEQUE?</p>
            <h2 className="font-serif text-3xl font-bold leading-tight sm:text-5xl">
              A Better Way to Learn Together
            </h2>
            <p className="mt-6 leading-8 text-[#75636A]">
              TRUEQUE encourages students to exchange knowledge
              instead of learning alone. It provides an opportunity
              to connect with peers, share skills, and develop
              practical knowledge.
            </p>
            <Link to="/register" className={`${primaryButton} mt-8`}>
              Become a Member →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F4E8EC] p-8 sm:translate-y-8">
              <div className="mb-6 text-5xl">🎓</div>
              <h3 className="text-xl font-bold">Peer-to-Peer Learning</h3>
              <p className="mt-4 text-sm leading-7 text-[#75636A]">
                Learn directly from fellow students.
              </p>
            </div>
            <div className="rounded-2xl bg-[#6D1835] p-8 text-white">
              <div className="mb-6 text-5xl">🤝</div>
              <h3 className="text-xl font-bold">Knowledge Exchange</h3>
              <p className="mt-4 text-sm leading-7 text-white/75">
                Share your abilities and learn from others.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className={sectionLabel}>SIMPLE PROCESS</p>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              How TRUEQUE Works
            </h2>
            <p className="mt-4 text-[#75636A]">
              Begin your skill-sharing journey with these simple steps.
            </p>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6D1835] font-serif text-xl font-bold text-white shadow-lg shadow-[#6D1835]/20">
                  {step.number}
                </div>
                <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#75636A]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE */}
      <section className="px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#F4E8EC] p-8 sm:p-12 lg:p-16">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className={sectionLabel}>GET STARTED</p>
              <h2 className="font-serif text-3xl font-bold sm:text-5xl">
                Explore Your Learning Journey
              </h2>
              <p className="mt-6 leading-8 text-[#75636A]">
                Take the next step towards discovering skills,
                connecting with students, and sharing knowledge.
              </p>
              <Link to="/matching" className={`${primaryButton} mt-8`}>
                Explore Now →
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: "👤", title: "Profile", text: "Manage your student profile." },
                { icon: "💬", title: "Connect", text: "Discover other learners." },
                { icon: "📖", title: "Learn", text: "Build your knowledge." },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E8D5DC] bg-white p-5 text-center"
                >
                  <span className="text-3xl">{item.icon}</span>
                  <h3 className="mt-4 font-bold">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#75636A]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#6D1835] px-6 py-16 text-white sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 text-center lg:flex-row lg:text-left">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold tracking-[0.22em] text-[#F0B8C9]">
              YOUR JOURNEY STARTS HERE
            </p>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              Ready to Learn and Share?
            </h2>
            <p className="mt-4 leading-7 text-white/75">
              Join TRUEQUE and become part of a collaborative
              student learning community.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-white px-7 py-3.5 text-sm font-bold text-[#6D1835] transition hover:-translate-y-1 hover:bg-[#F4E8EC]"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-white/60 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#6D1835]"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Home;
