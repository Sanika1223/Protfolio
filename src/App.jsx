import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight, BadgeCheck, BarChart3, Binary,
  ChevronDown, Download, Github,
  Layers3, Linkedin, Mail, MapPin, Menu, Phone, ScanLine, Settings2, Sparkles, X,
} from 'lucide-react';
import CurvedLensCarousel from './components/ui/CurvedLensCarousel';
import FloatingSkills from './components/ui/FloatingSkills';
import FlameButton from './components/ui/flame-button';
import CueFlexGrowBenefitsReveal from './components/ui/cue-flex-grow-benefits-reveal';
import { GlowCard } from '@/components/ui/spotlight-card';
import '@/components/ui/scatter-list.css';
import ShutterGlyphFooter from '@/components/ui/shutter-glyph-footer';
import RevenueGuardProject, { WeatherIntelligenceProject } from "@/components/ui/revenueguard-project";
import './Portfolio.css';

const MushroomMascot3D = lazy(() => import('./components/ui/MushroomMascot3D'));

const nav = [
  { label: 'Home', section: 'home' },
  { label: 'About', section: 'about' },
  { label: 'Skills', section: 'skills' },
  { label: 'Experience', section: 'experience' },
  { label: 'Projects', section: 'weather-intelligence' },
  { label: 'Let’s Connect', section: 'contact', className: 'nav-contact' },
];
const email = 'paratesanika@gmail.com';
const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent('Portfolio enquiry')}`;
const linkedin = 'https://www.linkedin.com/in/sanika-parate-665b6130a/';
const github = 'https://github.com/Sanika1223';
const resume = '/Sanika_Parate.pdf';
const resumeDownload = `${resume}?download=1`;

const credentialItems = [
  { title: 'B.Tech – Computer Science & Engineering', note: 'G. H. Raisoni University, Amravati · 2026 · CGPA: 8.51', category: 'Education' },
  { title: 'Data Analysis with Python', note: 'IBM Cognitive Class', category: 'Certification' },
  { title: 'Class XII – Maharashtra State Board', note: 'Sarveshwari Junior College · 2022 · 80%', category: 'Education' },
  { title: 'Google Analytics Certification (2026)', note: 'Google', category: 'Certification' },
  { title: 'Discover AI in Daily Life', note: 'Google for Education', category: 'Certification' },
];

const projects = [
  {
    no: '01',
    name: 'Delivery Performance Dashboard',
    architecture: 'delivery',
    type: 'FULL-STACK DATA ANALYTICS',
    desc: 'An interactive dashboard that analyses 25,000 delivery records to track delays, operational KPIs and delivery partner performance.',
    stack: ['React', 'Python', 'FastAPI', 'PostgreSQL'],
    tone: 'orange',
    image: '/images/delivery-performance.webp',
    workflow: ['Delivery records', 'Python data cleaning', 'PostgreSQL', 'FastAPI', 'React dashboard'],
    github: 'https://github.com/Sanika1223/Delivery-Performance-',
    diagram: 'https://gitdiagram.com/Sanika1223/Delivery-Performance-',
  },
  {
    no: '02',
    name: 'Loan Default Risk Dashboard',
    architecture: 'loan',
    type: 'FINANCIAL DATA ANALYTICS',
    desc: 'A Python and Power BI project that compares borrower profiles to identify patterns in loan default risk.',
    stack: ['Python', 'Pandas', 'Power BI'],
    tone: 'rust',
    image: '/images/loan-default-risk.webp',
    workflow: ['Loan records', 'Python data cleaning', 'Borrower and default analysis', 'Power BI dashboard'],
    github: 'https://github.com/Sanika1223/Loan-Default-Risk-Analysis',
    diagram: 'https://gitdiagram.com/Sanika1223/Loan-Default-Risk-Analysis',
  },
  {
    no: '03',
    name: 'Healthcare Analysis',
    architecture: 'healthcare',
    type: 'HEALTHCARE OPERATIONS & FINANCIAL PERFORMANCE',
    desc: 'Power BI tracks 73,000 patient encounters and costs across three hospitals.',
    stack: ['Python', 'PostgreSQL', 'Power BI', 'DAX'],
    tone: 'sand',
    image: '/images/healthcare-analysis.webp',
    alt: 'Healthcare Operations and Financial Performance dashboard in Power BI',
    workflow: ['Generate and clean hospital CSVs in Python', 'Preserve rejects and record validation results', 'Load cleaned tables into PostgreSQL and run analytical queries', 'Build the Power BI report with DAX measures'],
    github: 'https://github.com/Sanika1223/hospital_operations_intelligence',
    diagram: 'https://gitdiagram.com/Sanika1223/hospital_operations_intelligence',
  },
  {
    no: '04',
    name: 'Adidas Sales Analysis',
    architecture: 'adidas',
    type: 'BUSINESS INTELLIGENCE',
    desc: 'A four-page Power BI report covering Adidas sales trends, product performance, customers and inventory.',
    stack: ['Power BI', 'DAX', 'Power Query'],
    tone: 'sand',
    image: '/images/adidas-sales-analysis.webp',
    workflow: ['Adidas sales data', 'Power Query', 'Data model and DAX', 'Four-page Power BI report'],
    github: 'https://github.com/Sanika1223/Adidas-Sales-Dashboard',
    diagram: 'https://gitdiagram.com/Sanika1223/Adidas-Sales-Dashboard',
  },
];



const philosophy = [
  ['Data Accuracy', 'Reliable analysis starts with clean, validated and consistent data.', BadgeCheck],
  ['Problem Solving', 'Identify issues, investigate causes and work towards practical solutions.', Layers3],
  ['Continuous Learning', 'Explore technologies, improve technical skills and develop better ways of working.', Sparkles],
];

const strengths = [
  ['Data Quality', 'Validate, clean and reconcile data so reporting starts with reliable information.', ScanLine],
  ['Analytical Thinking', 'Use structured analysis and reporting to understand business and operational performance.', Binary],
  ['Technical Adaptability', 'Work across programming, databases, applications and frontend technologies.', Settings2],
];

const faqs = [
  ['What is your educational background?', 'I completed my B.Tech in Computer Science & Engineering at G. H. Raisoni University, Amravati, in 2026.'],
  ['Which languages and tools do you work with?', 'I use Python for data work, SQL for database queries and JavaScript for frontend development. I also work with HTML and CSS, build dashboards in Power BI, and use AI for tasks such as identifying anomalies and explaining findings.'],
  ['What data analytics tools do you use?', 'I use Microsoft Excel, Power BI, Jupyter Notebook, Pandas and NumPy. I work with PostgreSQL and MySQL for database queries.'],
  ['What projects have you worked on?', 'My projects include RevenueGuard AI, Delivery Performance Dashboard, Adidas Sales Analysis, and Loan Default Risk Dashboard.'],
  ['Do you have internship experience?', 'Yes. I worked as an MIS Executive Intern at KultureHire and as a JavaScript Development Intern at Slash Mark.'],
  ['What kind of opportunities are you interested in?', 'I’m interested in data analytics, business intelligence and reporting, and technical or application support.'],
];

function Reveal({ children, className = '' }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.52 }}>
      {children}
    </motion.div>
  );
}

function Title({ label, children, description }) {
  return <div className="section-title">
    <p className="eyebrow">{label}</p>
    <h2>{children}</h2>
    {description && <p className="section-description">{description}</p>}
  </div>;
}

function Mascot({ talking = false }) {
  return <Suspense fallback={<div className="mushroom-stage"><span className="mushroom-placeholder" role="status">Loading 3D mushroom…</span></div>}>
    <MushroomMascot3D talking={talking} />
  </Suspense>;
}

function MushroomMark() {
  const fallback = <span className="brand-mushroom" />;
  return (
    <div className="brand-mark" aria-hidden="true">
      <Suspense fallback={fallback}>
        <MushroomMascot3D decorative fallback={fallback} />
      </Suspense>
    </div>
  );
}

function SiteNav() {
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sections = nav.map(({ section }) => document.getElementById(section)).filter(Boolean);
    const update = () => {
      const visible = sections.filter((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.42);
      setActive(visible.at(-1)?.id ?? 'home');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return <header className="site-header">
    <div className="nav-inner">
      <a className="wordmark" href="#home" onClick={() => setOpen(false)}><MushroomMark />Sanika Parate</a>
      <nav id="site-menu" aria-label="Main navigation" className={open ? 'site-nav open' : 'site-nav'} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
        {nav.map(({ label, section, className }) => <a key={section} className={className} href={`#${section}`}
          aria-current={active === section ? 'location' : undefined}
          onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <FlameButton className="nav-cta" href="#contact" />
      <button type="button" className="menu-button" aria-controls="site-menu" aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}

function FAQ() {
  const [open, setOpen] = useState(null);
  const reduced = useReducedMotion();
  return <div className="faq-list">
    {faqs.map(([question, answer], index) => {
      const expanded = index === open;
      return <div className="faq-row" key={question}>
        <h3><button id={`faq-button-${index}`} type="button" aria-expanded={expanded}
          aria-controls={`faq-answer-${index}`} onClick={() => setOpen(expanded ? null : index)}>
          {question}<ChevronDown size={19} />
        </button></h3>
        <div id={`faq-answer-${index}`} aria-labelledby={`faq-button-${index}`}>
          <AnimatePresence initial={false}>
            {expanded && <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.24 }}><p>{answer}</p></motion.div>}
          </AnimatePresence>
        </div>
      </div>;
    })}
  </div>;
}

function ContactForm() {
  const [status, setStatus] = useState('idle');
  const [notice, setNotice] = useState('');
  const sending = useRef(false);
  const attempt = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (sending.current || !form.reportValidity()) return;

    const fields = Object.fromEntries(new FormData(form));
    for (const key of ['name', 'email', 'subject', 'message']) fields[key] = fields[key].trim();
    if (['name', 'email', 'subject', 'message'].some((key) => !fields[key])) {
      setStatus('error');
      setNotice('Please complete all four fields.');
      return;
    }

    const fingerprint = JSON.stringify(fields);
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, id: crypto.randomUUID(), submittedAt: new Date().toISOString() };
    }

    sending.current = true;
    setStatus('sending');
    setNotice('Sending your message…');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, submissionId: attempt.current.id, submittedAt: attempt.current.submittedAt }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.sent !== true) {
        setStatus('error');
        setNotice(result?.error || 'Your message couldn’t be sent. Please try again.');
        return;
      }
      form.reset();
      attempt.current = null;
      setStatus('success');
      setNotice('Thank you! Your message has been sent successfully.');
    } catch {
      setStatus('error');
      setNotice('We couldn’t confirm that your message was sent. Please try again.');
    } finally {
      sending.current = false;
    }
  }
  return <form className="contact-form" onSubmit={handleSubmit} aria-busy={status === 'sending'}>
    <div className="contact-honeypot" aria-hidden="true">
      <label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
    <div className="form-row">
      <label>Full name<input name="name" readOnly={status === 'sending'} autoComplete="name" required maxLength={100} /></label>
      <label>Email address<input type="email" name="email" readOnly={status === 'sending'} autoComplete="email" required maxLength={200} /></label>
    </div>
    <label>Subject<input name="subject" readOnly={status === 'sending'} required maxLength={150} /></label>
    <label>Message<textarea name="message" readOnly={status === 'sending'} rows="5" required maxLength={1500} /></label>
    <FlameButton type="submit" disabled={status === 'sending'} text={status === 'sending' ? 'Sending…' : 'Send Message'} />
    <p className="form-note" aria-live="polite">{notice || 'I’ll reply to the email address you provide.'}</p>
    <div className="actions contact-actions">
      <a className="pill secondary" href={gmailCompose} target="_blank" rel="noopener noreferrer">
        <Mail size={17} aria-hidden="true" /> Email me in Gmail <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <a
        className="pill secondary"
        href={`https://wa.me/919028296796?text=${encodeURIComponent(
          'Hi Sanika, I found your portfolio and wanted to get in touch.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Phone size={17} aria-hidden="true" /> WhatsApp me <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  </form>;
}

export default function App() {
  return <>
    <a className="skip" href="#home">Skip to content</a>
    <SiteNav />
    <main>
      <section id="home" className="hero-panel">
        <Reveal className="hero-content">
          <p className="eyebrow">Hello, I’m Sanika Parate</p>
          <h1>From data complexity <span>to business clarity.</span>{"\n"}</h1>
          <p className="hero-description">A curious mind at the intersection of data, technology, and problem solving <span>— driven to turn complex challenges into meaningful solutions.</span>{"\n"}</p>
          <div className="actions">
            <a className="pill primary" href={resume} target="_blank" rel="noreferrer">View Resume <ArrowUpRight size={17} /></a>
            <a className="pill secondary" href={resumeDownload} download="Sanika_Parate.pdf"><Download size={17} /> Download Resume</a>
          </div>
          <p className="hero-tagline">Data Analytics · Technology · Problem Solving</p>
        </Reveal>
        <Mascot talking />
      </section>

      <section id="about" className="section shell">
        <Reveal className="about-grid">
          <div className="about-visual">
            <img className="about-portrait" src="/images/sanika-portrait.jpg" alt="Sanika Parate" loading="lazy" decoding="async" />
            <span className="bubble bubble-first">Hi! I’m Sanika.</span>
            <span className="bubble bubble-second">I enjoy solving problems with data.</span>
            <span className="bubble bubble-third">Always learning, building and improving.</span>
          </div>
          <div>
            <Title label="About me">Hello, I’m Sanika.</Title>
            <p className="body-copy" style={{ whiteSpace: "pre-line" }}>{"Welcome to my little corner of the internet!\nMy journey is driven by an interest in technology, analytical thinking, and solving problems that matter. I enjoy learning from new experiences, exploring different perspectives, and applying my knowledge to build thoughtful, practical solutions.\n"}</p>
            <p className="body-copy">{"Beyond technical skills, I value creativity, collaboration, and continuous learning. I believe every experience offers an opportunity to improve, and every challenge is a chance to discover something new.\n"}</p>
          </div>
        </Reveal>
      </section>

      <FloatingSkills />

      <CueFlexGrowBenefitsReveal />

      <WeatherIntelligenceProject />
      <RevenueGuardProject />

      <section id="projects" className="section projects-section">
        <Reveal className="shell">
          <details className="project-archive">
            <summary>Explore more projects <ChevronDown size={20} /></summary>
            <CurvedLensCarousel singleImage flipMedia bend={0} slides={projects} label="Project gallery" background="#f3f1fa" ink="#17151f" height="min(680px, 90svh)" />
          </details>
        </Reveal>
      </section>

      <section className="section philosophy-section">
        <Reveal className="shell">
          <Title label="My approach" description="I believe meaningful solutions come from understanding problems, working with accurate information and continuously improving.">Think clearly. Analyse deeply.<br />Build better.</Title>
          <div className="card-grid">
            {philosophy.map(([title, copy, Icon]) => <GlowCard as="article" className="dark-card" glowColor="warm" customSize key={title}>
              <Icon size={27} /><h3>{title}</h3><p>{copy}</p>
            </GlowCard>)}
          </div>
        </Reveal>
        <Reveal className="shell approach-strengths">
          <Title label="What I bring">Less complexity.<br />More meaningful work.</Title>
          <div className="card-grid">
            {strengths.map(([title, copy, Icon]) => <GlowCard as="article" className="dark-card" glowColor="warm" customSize key={title}>
              <Icon size={27} /><h3>{title}</h3><p>{copy}</p>
            </GlowCard>)}
          </div>
        </Reveal>
      </section>

      <section className="section education-section scatter-education">
        <Reveal className="shell">
          <Title label="Education &amp; Certifications">My academic journey.</Title>
          <div className="credentials-list">
            {['Education', 'Certification'].map((category) => (
              <ul className="scatter-entries" aria-label={category === 'Education' ? category : 'Certifications'} key={category}>
                {credentialItems.filter((item) => item.category === category).map((item) => (
                  <li key={item.title}>
                    <span className="scatter-category">{item.category}</span>
                    <span className="scatter-title">{item.title}</span>
                    <span className="scatter-note">{item.note}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section shell">
        <Reveal className="opportunity-grid">
          <div>
            <Title label="Opportunities" description="I’m interested in opportunities where I can apply my analytical thinking, technical skills and problem-solving abilities while continuing to grow professionally.">Ready for the next opportunity.</Title>
            <FlameButton href="#contact" />
            <p className="form-note">Happy to discuss opportunities and collaborations.</p>
          </div>
          <div className="opportunity-list">
            {[[BarChart3, 'Data Analytics'], [Layers3, 'Business Intelligence & Reporting'], [Settings2, 'Technical & Application Support']].map(([Icon, label]) =>
              <div key={label}><Icon size={23} /><h3>{label}</h3></div>)}
          </div>
        </Reveal>
      </section>

      <section className="section faq-section">
        <Reveal className="shell faq-grid">
          <Title label="FAQ">A few things about me.</Title>
          <FAQ />
        </Reveal>
      </section>

      <section id="contact" className="section shell">
        <Reveal className="contact-grid">
          <div>
            <Title label="Contact" description="I’m happy to connect and discuss professional opportunities, projects and collaborations.">Let’s find a time to talk.</Title>
            <div className="contact-details">
              <a href={gmailCompose} target="_blank" rel="noopener noreferrer"><Mail size={18} />{email}</a>
              <a href="tel:+919028296796"><Phone size={18} />+91-9028296796</a>
              <span><MapPin size={18} />Nagpur, Maharashtra, India</span>
            </div>
            <div className="actions contact-actions">
              <a className="pill secondary" href={linkedin} target="_blank" rel="noreferrer"><Linkedin size={17} /> LinkedIn</a>
              <a className="pill secondary" href={github} target="_blank" rel="noreferrer"><Github size={17} /> GitHub</a>
              <a className="pill secondary" href={resumeDownload} download="Sanika_Parate.pdf"><Download size={17} /> Download Resume</a>
            </div>
          </div>
          <ContactForm />
        </Reveal>
      </section>
    </main>
    <ShutterGlyphFooter socials={[
      { label: 'LinkedIn', href: linkedin },
      { label: 'GitHub', href: github },
      { label: 'Email', href: `mailto:${email}` },
    ]} />
  </>;
}
