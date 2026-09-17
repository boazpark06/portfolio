import React from "react";
import "./index.css";

const projects = [
  {
    number: "01",
    name: "Chess",
    technologies: ["Python", "Pygame"],
    description:
      "Developed a Python/Pygame chess game implementing piece movement, turn management, captures, checkmate, and game-state logic.",
  },
  {
    number: "02",
    name: "Minesweeper",
    technologies: ["Java"],
    description:
      "Developed a Java Minesweeper game with interactive gameplay, randomized mine placement, tile revealing, and win/loss detection.",
  },
  {
    number: "03",
    name: "Maze Solver",
    technologies: ["Python", "Pygame"],
    description:
      "Developed a maze-solving application focused on pathfinding and algorithmic problem solving.",
  },
];

const skillGroups = [
  {
    title: "Programming Languages",
    skills: ["Python", "Java", "C", "Bash", "R"],
  },
  {
    title: "Query Languages",
    skills: ["SQL", "DQL", "SPL"],
  },
  {
    title: "Technologies & Tools",
    skills: [
      "Dynatrace",
      "Splunk",
      "Terraform",
      "ServiceNow",
      "Git",
      "GitHub",
      "Bitbucket",
      "Jira",
      "Confluence",
      "VS Code",
      "LaTeX",
    ],
  },
];

function App() {
  return (
    <div className="site">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <a href="#home" className="logo">
            Boaz Park
          </a>

          <ul className="nav-links">
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#education">Education</a>
            </li>
            <li>
              <a href="#experience">Experience</a>
            </li>
            <li>
              <a href="#projects">Projects</a>
            </li>
            <li>
              <a href="#skills">Skills</a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Hero */}
      <section id="home" className="hero section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-eyebrow">
              Computer Science Student. Prev @ Scotiabank.
            </div>

            <h1>
              Boaz
              Park
            </h1>

            <p className="hero-description">
              Currently a Computer Science student at Queen&apos;s University specializing
              in Software Design. Interested in software development/engineering,
              application support, and building reliable technical solutions.
            </p>

            <div className="hero-buttons">
              <a href="#projects" className="button button-primary">
                View Projects
              </a>

              <a href="#experience" className="button button-secondary">
                Experience
              </a>
            </div>

            <div className="hero-links">
              <a
                href="https://github.com/boazpark06"
                target="_blank"
                rel="noreferrer"
              >
                GitHub ↗
              </a>

              <a
                href="https://www.linkedin.com/in/boaz-park/"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">About</div>
            <h2>A little about me...</h2>
          </div>

          <div className="about-grid">
            <div className="about-card">
              <h3>Computer Science</h3>
              <p>
                I&apos;m a 3rd Year Computer Science student at Queen&apos;s University
                specializing in Software Design, with experience across
                software development, infrastructure monitoring, and technical support.
              </p>
            </div>

            <div className="about-card">
              <h3>Outside of Tech</h3>
              <p>
                Outside of programming, I enjoy swimming, skiing, biking, gaming, watching movies, and going on walks. My favourite game is Legend of Zelda: Breath of the Wild, and my favourite movie is Spiderman 2 (2004). 
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Education */}
      <section id="education" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Education</div>
            <h2>Academic Background</h2>
          </div>

          <div className="education-card">
            <div className="education-top">
              <div>
                <div className="education-school">
                  Queen&apos;s University
                </div>

                <h3>
                  Bachelor of Computer Science (Honours)
                </h3>

                <div className="education-specialization">
                  Specialization in Software Design
                </div>
              </div>

              <div className="education-details">
                <span>Sept 2024 – May 2029</span>
                <span>Kingston, Ontario</span>
              </div>
            </div>

            <div className="education-divider"></div>

            <div className="courses-title">
              Relevant Courses
            </div>

            <div className="course-list">
              <span>Data Structures</span>
              <span>Operating Systems</span>
              <span>System-Level Programming</span>
              <span>Computer Architecture</span>
              <span>Software Architecture</span>
              <span>Software Specifications</span>
              <span>
                Software Requirements and Quality Assurance
              </span>
              <span>Fundamentals of Software Development</span>
            </div>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Experience</div>
            <h2>Work &amp; Involvement</h2>
          </div>

          <div className="experience-list">
            <article className="experience-card">
              <div className="experience-top">
                <div>
                  <div className="experience-company">
                    Scotiabank
                  </div>

                  <h3>Application Support Analyst</h3>

                  <div className="experience-role">
                    Performance Capacity Management Team
                  </div>
                </div>

                <div className="experience-details">
                  <span>May 2026 – Aug 2026</span>
                  <span>      |      Toronto, Ontario</span>
                </div>
              </div>

              <ul>
                <li>
                  Built and refined Dynatrace dashboards using DQL for
                  infrastructure monitoring.
                </li>

                <li>
                  Converted 30+ Splunk alerts to DQL for a Grail migration
                  project.
                </li>

                <li>
                  Created reusable Dynatrace notebooks and dashboards for
                  App Team onboarding.
                </li>

                <li>
                  Implemented Configuration as Code using Terraform and
                  Git Bash.
                </li>

                <li>
                  Resolved Dynatrace support requests through ServiceNow
                  involving access, monitoring, and dashboards.
                </li>
              </ul>
            </article>

            <article className="experience-card">
              <div className="experience-top">
                <div>
                  <div className="experience-company">
                    Queen&apos;s Rocket Engineering Team
                  </div>

                  <h3>Club Member</h3>

                  <div className="experience-role">
                    Launch Control Subteam Member
                  </div>
                </div>

                <div className="experience-details">
                  <span>Oct 2025 – Apr 2026</span>
                  <span>      |      Kingston, Ontario</span>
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

      {/* Projects */}
      <section id="projects" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Projects</div>
            <h2>Selected Work</h2>
            <p>Some of the projects I&apos;ve worked on.</p>
          </div>

          <div className="project-grid">
            {projects.map((project) => (
              <article
                className="project-card"
                key={project.number}
              >
                <div className="project-number">
                  {project.number}
                </div>

                <h3>{project.name}</h3>

                <div className="project-tech">
                  {project.technologies.join(" · ")}
                </div>

                <p>{project.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-label">Skills</div>
            <h2>Technical Skills</h2>
          </div>

          <div className="skills-container">
            {skillGroups.map((group) => (
              <div className="skill-group" key={group.title}>
                <h3>{group.title}</h3>

                <div className="skill-list">
                  {group.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="section contact-section">
        <div className="container">
          <div className="contact-card">
            <h2>Let&apos;s connect.</h2>

            <p>
              Feel free to reach out if you&apos;d like to connect.
            </p>

            <a
              href="boazpark0313@gmail.com"
              className="contact-email"
            >
              boazpark0313@gmail.com
            </a>
          </div>
        </div>
      </section>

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

