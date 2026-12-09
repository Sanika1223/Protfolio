
import { GooeyLoader } from './components/ui/loader-10';
import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  BarChart3,
  ChartNoAxesCombined,
  Code2,
  Database,
  Menu,
  X,
} from 'lucide-react';
import './App.css';
import MushroomContact from './components/ui/MushroomContact';
import CurvedLensCarousel from './components/ui/CurvedLensCarousel';
import GradientBlinds from './components/ui/GradientBlinds';

gsap.registerPlugin(ScrollTrigger);

const navItems = ['Home', 'Skills', 'Projects', 'Journey'];

const skillGroups = [
  {
    title: 'Data Analytics',
    icon: ChartNoAxesCombined,
    items: [
      'Data Cleaning',
      'Exploratory Data Analysis',
      'Statistical Analysis',
      'KPI Analysis',
      'Data Visualization',
      'Business Reporting',
    ],
  },
  {
    title: 'Programming',
    icon: Code2,
    items: ['Python', 'Pandas', 'NumPy', 'SQL', 'R', 'JavaScript'],
  },
  {
    title: 'BI & Visualization',
    icon: BarChart3,
    items: [
      'Power BI',
      'DAX',
      'Power Query',
      'Tableau',
      'Matplotlib',
      'Seaborn',
    ],
  },
  {
    title: 'Tools & Databases',
    icon: Database,
    items: ['Excel', 'PostgreSQL', 'MySQL', 'Jupyter', 'Git & GitHub'],
  },
];

const projects = [
  {
    no: '01',
    name: 'Delivery Performance Dashboard',
    type: 'FULL-STACK DATA ANALYTICS',
    desc: 'Built an interactive dashboard to analyse 25,000 delivery records, track operational KPIs, identify delays and evaluate delivery partner performance.',
    stack: ['React', 'Python', 'FastAPI', 'PostgreSQL'],
    tone: 'orange',
    image: '/images/delivery-performance.webp',
    github: 'https://github.com/Sanika1223/Delivery-Performance-',
  },
  {
    no: '02',
    name: 'Adidas Sales Analysis',
    type: 'BUSINESS INTELLIGENCE',
    desc: 'Developed a four-page Power BI dashboard to explore sales trends, product performance, customer insights and inventory operations.',
    stack: ['Power BI', 'DAX', 'Power Query'],
    tone: 'sand',
    image: '/images/adidas-sales-analysis.webp',
    github: 'https://github.com/Sanika1223/Adidas-Sales-Dashboard',
  },
  {
    no: '03',
    name: 'Loan Default Risk Dashboard',
    type: 'FINANCIAL DATA ANALYTICS',
    desc: 'Cleaned and analysed loan data using Python and developed a Power BI dashboard to explore borrower profiles and default risk patterns.',
    stack: ['Python', 'Pandas', 'Power BI'],
    tone: 'rust',
    image: '/images/loan-default-risk.webp',
    github: 'https://github.com/Sanika1223/Loan-Default-Risk-Analysis',
  },
  {
    no: '04',
    name: 'AI Business Operations Intelligence',
    type: 'AI & BUSINESS ANALYTICS',
    desc: 'Exploring how data analytics and AI-driven insights can help identify operational patterns and support smarter business decisions.',
    stack: ['Python', 'Pandas', 'Data Analysis'],
    tone: 'orange',
    github: 'https://github.com/Sanika1223/AI_Business_Operations_Intelligence',
  },
  {
    no: '05',
    name: 'Customer Churn Analysis',
    type: 'CUSTOMER ANALYTICS',
    desc: 'Analysed customer behaviour and retention patterns to identify churn indicators, understand customer loyalty and uncover opportunities to improve retention.',
    stack: ['Python', 'Pandas', 'Power BI', 'SQL'],
    tone: 'rust',
  },
  {
    no: '06',
    name: 'Customer Segmentation & RFM Analysis',
    type: 'MARKETING ANALYTICS',
    desc: 'Applied RFM analysis to segment customers based on purchasing behaviour and identify valuable customer groups for targeted business strategies.',
    stack: ['Python', 'Pandas', 'SQL', 'Data Visualization'],
    tone: 'sand',
  },
];

function SectionHeading({ eyebrow, title, accent, note }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>
        {title} <span>{accent}</span>
      </h2>
      {note && <p className="section-note">{note}</p>}
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('Home');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.12,
      });

      gsap.utils.toArray('.reveal').forEach((element) => {
        gsap.from(element, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, [isLoading]);

  useEffect(() => {
    if (isLoading) return;

    const sections = navItems
      .map((item) => document.getElementById(item.toLowerCase()))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const current = navItems.find(
              (item) => item.toLowerCase() === entry.target.id
            );

            if (current) setActive(current);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [isLoading]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {isLoading ? (
        <div className="loading-screen">
          <GooeyLoader
            className="portfolio-gooey-loader"
            primaryColor="#f87171"
            secondaryColor="#fca5a5"
            borderColor="#e5e7eb"
          />
          <p className="loading-greeting">Hi, I'm Sanika!</p>
        </div>
      ) : (
        <main>
          {/* HERO SECTION */}
          <section className="hero" id="home">
            <div
              className="hero-frame"
              onPointerMove={(event) => {
                if (event.pointerType === 'touch') return;

                const bounds =
                  event.currentTarget.getBoundingClientRect();

                const x =
                  ((event.clientX - bounds.left) / bounds.width) * 100;

                const y =
                  ((event.clientY - bounds.top) / bounds.height) * 100;

                event.currentTarget.style.setProperty('--pointer-x', `${x}%`);
                event.currentTarget.style.setProperty('--pointer-y', `${y}%`);
                event.currentTarget.style.setProperty(
                  '--pointer-dx',
                  `${(x - 50) / 50}`
                );
                event.currentTarget.style.setProperty(
                  '--pointer-dy',
                  `${(y - 50) / 50}`
                );
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty('--pointer-x', '50%');
                event.currentTarget.style.setProperty('--pointer-y', '50%');
                event.currentTarget.style.setProperty('--pointer-dx', '0');
                event.currentTarget.style.setProperty('--pointer-dy', '0');
              }}
            >
              {/* GRADIENT BLINDS BACKGROUND */}
              <div className="hero-gradient-bg">
                <GradientBlinds
                  gradientColors={[
                    '#7f3438',
                    '#f87171',
                    '#fca5a5',
                    '#6b343b',
                  ]}
                  angle={25}
                  blindCount={24}
                  blindMinWidth={60}
                  spotlightRadius={0.20}
                  spotlightSoftness={2.2}
                  spotlightOpacity={0.5}
                  shine={0.18}
                  relief={0.2}
                  glow={0.05}
                  sway={0.15}
                  speed={0.85}
                  hoverTilt={0.15}
                  clickEffect="ripple"
                  idle="drift"
                  noise={0.06}
                  gradientSpeed={0.99}
                  mixBlendMode="lighten"
                />
              </div>

              <header className="site-header">
                <a className="brand" href="#home" onClick={closeMenu}>
                  SANIKA <span>PARATE</span><i>.</i>
                </a>

                <button
                  className="menu-toggle"
                  aria-label="Toggle navigation"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  {menuOpen ? <X /> : <Menu />}
                </button>

                <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
                  {navItems.map((item) => (
                    <a
                      key={item}
                      className={active === item ? 'active' : ''}
                      href={`#${item.toLowerCase()}`}
                      onClick={closeMenu}
                    >
                      {item}
                    </a>
                  ))}
                </nav>

                <a
                  className="resume-link"
                  href="/Sanika_Parate.pdf"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open resume in a new tab"
                >
                  RESUME <ArrowUpRight size={15} />
                </a>
              </header>

              <div className="hero-layout">
                <div className="hero-copy">
                  <p className="eyebrow">
                    DATA ANALYTICS · COURAGE TO EXPLORE
                  </p>

                  <h1
                    style={{
                      fontSize: 'clamp(40px, 5vw, 64px)',
                      lineHeight: 1.08,
                    }}
                  >
                    I've always felt there was more to{' '}
                    <span>discover.</span>
                  </h1>
                  <br></br>
                  <h2 className="hero-tagline">
                    Curious enough to question. Brave enough to explore.
                  </h2>

                  <p className="hero-intro">
                    I find excitement in the unknown, courage in challenges,
                    and meaning in the little details others might overlook. I
                    believe every new challenge is a chance to discover
                    something, learn something, and become a little better than
                    yesterday.
                  </p>
                </div>
              </div>

              <div className="hero-bottom">
                <span>
                  DATA ANALYSIS <i>×</i> VISUAL STORYTELLING
                </span>

                <p>
                  Exploring patterns. Finding meaning. Creating impact.
                </p>
              </div>
            </div>
          </section>

          {/* SKILLS SECTION */}
          <section className="skills section" id="skills">
            <div className="section-inner">
              <div className="reveal">
                <SectionHeading
                  eyebrow="01 / CAPABILITIES"
                  title="The tools behind"
                  accent="the thinking."
                  note="A growing toolkit for exploring, analysing and communicating data."
                />
              </div>

              <div className="skill-groups">
                {skillGroups.map((group, index) => {
                  const Icon = group.icon;

                  return (
                    <article className="skill-group reveal" key={group.title}>
                      <div className="skill-group-head">
                        <span className="skill-icon">
                          <Icon size={19} />
                        </span>

                        <span className="skill-count">0{index + 1}</span>
                      </div>

                      <h3>{group.title}</h3>

                      <div className="skill-tags">
                        {group.items.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* PROJECTS SECTION */}
          <section className="projects section" id="projects">
            <div className="section-inner">
              <CurvedLensCarousel
                slides={projects}
                label="02 / SELECTED WORK"
              />

              <p className="project-footnote">
                MORE IDEAS ARE ALWAYS TAKING SHAPE <span>✳</span>
              </p>
            </div>
          </section>

          {/* JOURNEY SECTION */}
          <section className="journey section" id="journey">
            <div className="section-inner journey-layout">
              <div className="reveal">
                <SectionHeading
                  eyebrow="03 / THE JOURNEY"
                  title="Built on learning."
                  accent="Driven by curiosity."
                  note="Every step adds a new perspective. Here’s the foundation I’m building on."
                />
              </div>

              <div className="timeline reveal">
                <div className="timeline-entry">
                  <span className="timeline-dot" />

                  <p className="timeline-label">EDUCATION</p>

                  <h3>B.Tech — Computer Science</h3>

                  <p>GH Raisoni University</p>

                  <span className="timeline-meta">CGPA · 8.51</span>
                </div>

                <div className="timeline-entry">
                  <span className="timeline-dot" />

                  <p className="timeline-label">PRACTICAL EXPERIENCE</p>

                  <h3>Analytics & project work</h3>

                  <p>
                    Hands-on work across data analysis, dashboards, Python and
                    SQL projects.
                  </p>

                  <span className="timeline-meta">
                    LEARNING BY BUILDING
                  </span>
                </div>

                <div className="timeline-entry">
                  <span className="timeline-dot" />

                  <p className="timeline-label">CURRENT FOCUS</p>

                  <h3>Growing as a data professional</h3>

                  <p>
                    Strengthening analytical skills, building practical
                    projects and exploring opportunities in data analytics.
                  </p>

                  <span className="timeline-meta">WHAT’S NEXT</span>
                </div>
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="footer">
            <a className="brand" href="#home">
              SANIKA <span>PARATE</span><i>.</i>
            </a>

            <span>
              Designed with curiosity and a little bit of warmth.
            </span>

            <a href="#home" className="back-top">
              BACK TO TOP ↑
            </a>

            <small>
              © {new Date().getFullYear()} SANIKA PARATE
            </small>
          </footer>

          {/* FLOATING MUSHROOM CONTACT */}
          <MushroomContact />
        </main>
      )}
    </>
  );
}
