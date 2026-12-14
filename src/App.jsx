import { useEffect, useRef, useState } from "react";
import SkillBelts from "./SkillBelt.jsx";
import HeroFigures from "./HeroFigures.jsx";
import linkedinLogo from "./assets/linkedin.svg";
import queensShield from "./assets/queens-shield.png";
import scotiabankLogo from "./assets/scotiabank.svg";
import qretLogo from "./assets/qret.png";
import snoozeCover from "./assets/snooze-lose-repeat.png";

const courses = [
  ["Data Structures", "M12 7v4M5 16v-5h14v5 M9 3h6v4H9z M2 16h6v5H2z M16 16h6v5h-6z"],
  ["Operating Systems", "M3 4h18v13H3z M3 8h18 M8 21h8 M12 17v4"],
  ["System-Level Programming", "m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16"],
  ["Computer Architecture", "M6 6h12v12H6z M9 9h6v6H9z M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"],
  ["Software Architecture", "m12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5"],
  ["Software Requirements and Quality Assurance", "M7 5h-2v16h14V5h-2 M9 3h6v4H9z M8 14l3 3 5-6"],
];

const skillGroups = [
  {
    title: "Programming Languages",
    skills: [
      ["Python", "python.svg"],
      ["Java", "java.svg"],
      ["C", "c.svg"],
      ["C++", "cplusplus.svg"],
      ["Bash", "bash.svg"],
      ["R", "r.svg"],
      ["SQL", "sql.svg"],
    ],
  },
  {
    title: "Technologies & Tools",
    skills: [
      ["Dynatrace", "dynatrace.svg"],
      ["Splunk", "splunk.svg"],
      ["Terraform", "terraform.svg"],
      ["ServiceNow", "servicenow.png"],
      ["Git", "git.svg"],
      ["GitHub", "github.svg"],
      ["Bitbucket", "bitbucket.svg"],
      ["Jira", "jira.svg"],
      ["Confluence", "confluence.svg"],
      ["VS Code", "vscode.svg"],
      ["LaTeX", "latex.svg"],
    ],
  },
];

function SkillsSection() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header">
          <h2>Skills<span className="heading-dot">.</span></h2>
        </div>
        <SkillBelts groups={skillGroups} />
      </div>
    </section>
  );
}

function ThemeButton() {
  const [isLight, setIsLight] = useState(() => document.documentElement.dataset.theme === "light");

  function switchTheme() {
    const theme = isLight ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setIsLight(!isLight);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // The theme still works for this visit when storage is unavailable.
    }
  }

  return (
    <button type="button" className="theme-button" onClick={switchTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {isLight ? <path d="M20.5 15a8.8 8.8 0 0 1-11.6-11.6A9.1 9.1 0 1 0 20.5 15Z" /> : <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </>}
      </svg>
      {isLight ? "Dark" : "Light"}
    </button>
  );
}

function App() {
  const mainRef = useRef(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.15 });
    for (const heading of mainRef.current.querySelectorAll(".section-header, .contact-card h2")) {
      observer.observe(heading);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className="site">
      <nav className="navbar" aria-label="Main navigation">
        <div className="nav-container">
          <a href="#home" className="logo">
            <span className="monogram" aria-hidden="true">bp</span>
            Boaz Park
          </a>
          <ul className="nav-links">
            {["About", "Education", "Experience", "Projects", "Skills"].map((section) => (
              <li key={section}><a href={`#${section.toLowerCase()}`}>{section}</a></li>
            ))}
          </ul>
          <ThemeButton />
        </div>
      </nav>

      <main ref={mainRef}>
        <section id="home" className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <p className="eyebrow"><span className="intro-rule" />Queen’s University Computer Science Student</p>
              <h1><span>Boaz</span> <em>Park</em></h1>
              <div className="hero-buttons">
                <a href="#experience" className="text-action">Experience <span aria-hidden="true">→</span></a>
                <a href="#projects" className="button">Projects <span aria-hidden="true">↘</span></a>
              </div>
              <div className="hero-links">
                <a href="https://github.com/boazpark06" target="_blank" rel="noreferrer">
                  <img className="github-mark" src={`${import.meta.env.BASE_URL}skills/github.svg`} alt="" width="18" height="18" />
                  GitHub <span aria-hidden="true">↗</span>
                </a>
                <a href="https://www.linkedin.com/in/boaz-park/" target="_blank" rel="noreferrer">
                  <img src={linkedinLogo} alt="" width="18" height="18" />
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <HeroFigures />
          </div>
        </section>

        {/* About */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-header">
              <h2>About<span className="heading-dot">.</span></h2>
            </div>

            <div className="about-grid">
              <div className="about-card about-study">
                <p className="about-lead">
                  I’m a third-year Computer Science student at Queen’s, specializing in <em>Software Design.</em>
                </p>
                <p>
                  At Scotiabank, I worked on the monitoring systems behind the software,
                  from infrastructure dashboards to the alerts that tell a team when something needs attention.
                </p>
              </div>

              <div className="about-card about-personal">
                <h3>Off the clock</h3>
                <p>
                  I like swimming, skiing, biking, and heading out for a hike.
                  When I’m in the mood for a game, my favourite is <cite>The Legend of Zelda: Breath of the Wild</cite>.
                  For movie/TV night, it’s <cite>Spider-Man 2</cite> (2004) or <cite>Attack on Titan</cite>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Education */}
        <section id="education" className="section">
          <div className="container">
            <div className="section-header">
              <h2>Education<span className="heading-dot">.</span></h2>
            </div>

            <div className="education-card">
              <div className="education-top">
                <div className="education-identity">
                  <span className="hover-art">
                    <img className="university-logo" src={queensShield} alt="" width="70" height="70" />
                  </span>
                  <div>
                    <div className="education-school">Queen’s University</div>
                    <h3>Bachelor of Computer Science (Honours)</h3>
                    <div className="education-specialization">Specialization in Software Design</div>
                  </div>
                </div>

                <div className="education-details">
                  <span>Sept 2024 – Apr 2029</span>
                  <span>Kingston, Ontario</span>
                </div>
              </div>

              <div className="coursework">
                <h3 className="courses-title">Relevant courses</h3>
                <ul className="course-list">
                  {courses.map(([name, iconPath]) => (
                    <li key={name}>
                      <svg viewBox="0 0 24 24" width="23" height="23" fill="none"
                        stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                        <path d={iconPath} />
                      </svg>
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="section">
          <div className="container">
            <div className="section-header">
              <h2>Experience<span className="heading-dot">.</span></h2>
            </div>

            <div className="experience-list">
              <article className="experience-card">
                <div className="experience-top">
                  <div className="experience-identity">
                    <span className="hover-art">
                      <img className="company-icon scotiabank-icon" src={scotiabankLogo} alt="" width="56" height="56" />
                    </span>
                    <div>
                      <div className="experience-company">
                        Scotiabank
                      </div>

                      <h3>Performance and Observability Engineer Intern</h3>

                      <div className="experience-role">
                        Performance Capacity Management Team
                      </div>
                    </div>
                  </div>

                  <div className="experience-details">
                    <span>May 2026 – Aug 2026</span>
                    <span>Toronto, Ontario</span>
                  </div>
                </div>

                <ul>
                  <li>
                    Built Dynatrace dashboards in DQL to track infrastructure performance.
                  </li>

                  <li>
                    Rewrote 30+ Splunk alerts in DQL as part of a migration project.
                  </li>

                  <li>
                    Created reusable notebooks and dashboards to help application teams get onboarded with Dynatrace.
                  </li>

                  <li>
                    Managed configuration as code with Terraform for Dynatrace dashboards.
                  </li>

                  <li>
                    Resolved ServiceNow requests for Dynatrace access, monitoring, and dashboard related issues.
                  </li>
                </ul>
              </article>

              <article className="experience-card">
                <div className="experience-top">
                  <div className="experience-identity">
                    <span className="hover-art">
                      <img className="company-icon qret-icon" src={qretLogo} alt="" width="56" height="56" />
                    </span>
                    <div>
                      <div className="experience-company">
                        Queen&apos;s Rocket Engineering Team
                      </div>

                      <h3>Club Member</h3>

                      <div className="experience-role">
                        Launch Control Subteam Member
                      </div>
                    </div>
                  </div>

                  <div className="experience-details">
                    <span>Oct 2025 – Apr 2026</span>
                    <span>Kingston, Ontario</span>
                  </div>
                </div>

                <ul>
                  <li>
                    Developed Python scripts to test communication and
                    integration between external devices and the main rocket.
                  </li>

                  <li>
                    Documented rocket setup, server startup, and device
                    connectivity procedures while troubleshooting integration
                    issues.
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="projects" className="section projects-section">
          <div className="container">
            <div className="section-header">
              <h2>Featured project<span className="heading-dot">.</span></h2>
            </div>
            <article className="project-card">
              <div className="project-art">
                <span className="hover-art">
                  <img src={snoozeCover} alt="Pixel art of a student carrying a sword toward a campus clock tower"
                    width="144" height="192" loading="lazy" />
                </span>
              </div>
              <div className="project-copy">
                <div className="project-tech">C++ / raylib</div>
                <h3>Snooze. Lose. Repeat</h3>
                <p>
                  The mission is to get to school while sleep deprived. Four levels of hidden traps and sarcastic commentary
                  making the trip harder than it sounds. I was one of the level architects and programmers on
                  the team behind this 2D platformer game. Final Project submission for Cisc 320.
                </p>
                <a className="text-action" href="https://github.com/boazpark06/snooze-loose-repeat"
                  target="_blank" rel="noreferrer">
                  View on GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          </div>
        </section>

        <SkillsSection />

        {/* Contact */}
        <section id="contact" className="section contact-section">
          <div className="container">
            <div className="contact-card">
              <h2>Let's <em>Connect.</em></h2>

              <a
                href="mailto:boazpark0313@gmail.com"
                className="contact-email"
              >
                boazpark0313@gmail.com
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer>
        <div className="footer-container">
          <p>© 2026 Boaz Park</p>

          <div className="footer-links">
            <a
              href="https://github.com/boazpark06"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>

            <a
              href="https://www.linkedin.com/in/boaz-park/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

