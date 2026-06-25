import { useEffect, useMemo, useRef, useState } from 'react';
import { experience, profile, projects, services, skills, stats } from './data/profile.js';

const useReveal = () => {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.18 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
};

const StarCanvas = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let raf;
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 1 + 0.25,
      r: Math.random() * 1.6 + 0.2,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18
    }));

    const resize = () => {
      width = canvas.width = window.innerWidth * window.devicePixelRatio;
      height = canvas.height = window.innerHeight * window.devicePixelRatio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      width = window.innerWidth;
      height = window.innerHeight;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p, i) => {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 211, 112, ${0.15 + p.z * 0.2})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(255, 185, 90, ${0.045 * (1 - dist / 120)})`;
            ctx.stroke();
          }
        }
      });
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="star-canvas" aria-hidden="true" />;
};

const Cursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    const move = (event) => {
      const { clientX, clientY } = event;
      dot.current.style.transform = `translate(${clientX}px, ${clientY}px)`;
      ring.current.animate(
        { transform: `translate(${clientX}px, ${clientY}px)` },
        { duration: 450, fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
      document.documentElement.style.setProperty('--mouse-x', `${clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${clientY}px`);
    };

    const hoverables = 'a, button, .project-card, .skill-pill, input, textarea';
    const enter = () => document.body.classList.add('cursor-grow');
    const leave = () => document.body.classList.remove('cursor-grow');

    window.addEventListener('mousemove', move);
    document.querySelectorAll(hoverables).forEach((el) => {
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
    });

    return () => window.removeEventListener('mousemove', move);
  }, []);

  return (
    <>
      <span ref={dot} className="cursor-dot" />
      <span ref={ring} className="cursor-ring" />
    </>
  );
};

const Preloader = () => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHidden(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`preloader ${hidden ? 'hide' : ''}`}>
      <div className="boot-card">
        <div className="boot-top">
          <span />
          <span />
          <span />
        </div>
        <p>booting portfolio.system</p>
        <h3>Loading Arham Ali</h3>
        <div className="boot-lines">
          <span>initializing React interface...</span>
          <span>connecting MERN projects...</span>
          <span>launching futuristic UI...</span>
        </div>
        <div className="load-bar"><i /></div>
      </div>
    </div>
  );
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const links = ['home', 'projects', 'skills', 'experience', 'contact'];

  return (
    <nav className="navbar">
      <a href="#home" className="logo" onClick={() => setOpen(false)}>
        <span className="logo-photo"><img src="/arham-profile.png" alt="Arham Ali" /></span>
        <b>Arham.dev</b>
      </a>
      <button className="menu-toggle" onClick={() => setOpen((value) => !value)}>
        <i />
        <i />
      </button>
      <div className={`nav-links ${open ? 'open' : ''}`}>
        {links.map((link) => (
          <a key={link} href={`#${link}`} onClick={() => setOpen(false)}>
            {link}
          </a>
        ))}
      </div>
    </nav>
  );
};

const Hero = () => (
  <section id="home" className="hero section">
    <div className="hero-copy" data-reveal>
      <span className="status-badge"><i /> Available for MERN Internship / Junior Role</span>
      <h1>
        Building <span>future-ready</span> MERN web experiences.
      </h1>
      <p>{profile.pitch}</p>
      <div className="hero-actions">
        <a href="#projects" className="btn primary">Explore Projects</a>
        <a href={`mailto:${profile.email}`} className="btn ghost">Hire / Contact Me</a>
      </div>
      <div className="hero-contact-row">
        <a className="contact-chip" href={`mailto:${profile.email}`}>{profile.email}</a>
        <a className="contact-chip" href="https://wa.me/923150076586" target="_blank" rel="noreferrer">WhatsApp: {profile.phone}</a>
      </div>
      <div className="stats-grid">
        {stats.map((item) => (
          <div key={item.label} className="stat-card">
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="hero-visual" data-reveal>
      <div className="holo-card">
        <div className="holo-orbit orbit-one" />
        <div className="holo-orbit orbit-two" />
        <div className="avatar-core">
          <img src="/arham-profile.png" alt="Arham Ali portrait" />
          <small>MERN</small>
        </div>
        <div className="floating-chip chip-a">React.js</div>
        <div className="floating-chip chip-b">Node APIs</div>
        <div className="floating-chip chip-c">MongoDB</div>
        <div className="terminal-card">
          <div className="terminal-dots"><i /><i /><i /></div>
          <code>$ npm run build</code>
          <code>✓ deployed to Vercel</code>
          <code>✓ backend live on Render</code>
        </div>
      </div>
    </div>
  </section>
);

const Marquee = () => (
  <div className="marquee">
    <div>
      {[...skills, ...skills].map((skill, index) => (
        <span key={`${skill}-${index}`}>{skill}</span>
      ))}
    </div>
  </div>
);

const ProjectCard = ({ project, index }) => (
  <article className="project-card" data-reveal style={{ '--accent': project.accent }}>
    <div className="project-head">
      <span>0{index + 1}</span>
      <small>{project.year}</small>
    </div>
    <div className="project-glow" />
    <h3>{project.name}</h3>
    <p className="project-type">{project.type}</p>
    <p>{project.summary}</p>
    <div className="stack-list">
      {project.stack.map((item) => <span key={item}>{item}</span>)}
    </div>
    <ul>
      {project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
    </ul>
    <div className="project-actions">
      <a href={project.live} target="_blank" rel="noreferrer">Live Site</a>
      <a href={project.github} target="_blank" rel="noreferrer">GitHub</a>
    </div>
  </article>
);

const Projects = () => (
  <section id="projects" className="section projects-section">
    <div className="section-title" data-reveal>
      <span>Selected work</span>
      <h2>Projects that prove I can build, debug and deploy.</h2>
      <p>Each project is designed around real MERN responsibilities: frontend UI, REST APIs, authentication, database modeling and cloud deployment.</p>
    </div>
    <div className="projects-grid">
      {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
    </div>
  </section>
);

const Skills = () => (
  <section id="skills" className="section skills-section">
    <div className="section-title" data-reveal>
      <span>Technical signal</span>
      <h2>Stack built for real MERN work.</h2>
    </div>
    <div className="skills-layout">
      <div className="skill-orbit" data-reveal>
        <div className="orbit-ring r1" />
        <div className="orbit-ring r2" />
        <div className="orbit-ring r3" />
        <strong>JS</strong>
        <span>React</span>
        <span>Node</span>
        <span>Mongo</span>
        <span>Git</span>
      </div>
      <div className="skills-cloud" data-reveal>
        {skills.map((skill) => <span className="skill-pill" key={skill}>{skill}</span>)}
      </div>
    </div>
  </section>
);

const Experience = () => (
  <section id="experience" className="section experience-section">
    <div className="section-title" data-reveal>
      <span>Experience</span>
      <h2>Practical development background with fast learning ability.</h2>
    </div>
    <div className="timeline">
      {experience.map((item) => (
        <div className="timeline-item" key={item.role} data-reveal>
          <div className="timeline-dot" />
          <div className="timeline-card">
            <span>{item.duration}</span>
            <h3>{item.role}</h3>
            <p>{item.company}</p>
            <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </div>
        </div>
      ))}
    </div>
  </section>
);

const GitHubPulse = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://api.github.com/users/ArhamCodes-cmd/repos?sort=updated&per_page=4')
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setRepos(Array.isArray(data) ? data : []))
      .catch(() => setRepos([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section github-section">
      <div className="github-panel" data-reveal>
        <div>
          <span className="mini-label">Free API integration</span>
          <h2>Live GitHub Pulse</h2>
          <p>This section uses the public GitHub API to show repository activity without any paid API key.</p>
        </div>
        <div className="repo-grid">
          {loading && <p>Fetching repositories...</p>}
          {!loading && repos.length === 0 && <p>GitHub repositories could not be loaded right now.</p>}
          {repos.map((repo) => (
            <a className="repo-card" key={repo.id} href={repo.html_url} target="_blank" rel="noreferrer">
              <strong>{repo.name}</strong>
              <span>{repo.language || 'Code'} • ⭐ {repo.stargazers_count}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

const Contact = () => {
  const mailBody = useMemo(() => encodeURIComponent('Hi Arham, I saw your portfolio and would like to discuss an opportunity.'), []);
  return (
    <section id="contact" className="section contact-section">
      <div className="contact-card" data-reveal>
        <span className="mini-label">Let us build something</span>
        <h2>Ready for MERN interviews, internships and junior developer roles.</h2>
        <p>{profile.tagline}</p>
        <div className="service-grid">
          {services.map((service) => <span key={service}>{service}</span>)}
        </div>
        <div className="contact-meta">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href="https://wa.me/923150076586" target="_blank" rel="noreferrer">WhatsApp: {profile.phone}</a>
        </div>
        <div className="contact-actions">
          <a className="btn primary" href={`mailto:${profile.email}?subject=MERN Developer Opportunity&body=${mailBody}`}>Email Me</a>
          <a className="btn ghost" href="https://wa.me/923150076586" target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          <a className="btn ghost" href={profile.github} target="_blank" rel="noreferrer">View GitHub</a>
        </div>
      </div>
    </section>
  );
};

const ScrollProgress = () => {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
    };
    update();
    window.addEventListener('scroll', update);
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className="scroll-progress" style={{ width: `${progress}%` }} />;
};

function App() {
  useReveal();

  return (
    <>
      <Preloader />
      <Cursor />
      <ScrollProgress />
      <StarCanvas />
      <div className="noise" />
      <div className="spotlight" />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Projects />
        <Skills />
        <Experience />
        <GitHubPulse />
        <Contact />
      </main>
      <footer>
        <span>© 2026 Arham Ali</span>
        <span>{profile.email} • {profile.phone}</span>
      </footer>
    </>
  );
}

export default App;
