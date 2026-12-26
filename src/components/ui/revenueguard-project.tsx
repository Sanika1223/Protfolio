import type { ReactNode } from 'react';
import { ExternalLink, Github, Network } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import './testimonial.css';
import './revenueguard-project.css';
import RevenueGuardWorkflow from './revenueguard-workflow';

const automation = [
  'Ingest and reconcile financial data with Prefect.',
  'Send instant Gmail alerts and generate PDF reports on demand or on a schedule.',
  'Monitor model drift.',
];

const revenueLinks = [
  ['View GitHub Repository', 'https://github.com/Sanika1223/RevenueGuard-AI-', Github],
  ['Explore System Architecture (GitDiagram)', 'https://gitdiagram.com/Sanika1223/RevenueGuard-AI-', Network],
] as const;

const revenueColumns = [
  [
    {
      style: 'feature',
      title: 'Project Description',
      description: 'An AI-powered financial intelligence platform that detects revenue leakage, automates financial investigations, generates actionable reports and delivers instant email alerts.',
    },
    {
      style: 'lavender',
      title: '120,900 Synthetic Transactions',
      description: 'Multi-source financial reconciliation and automated revenue leakage monitoring.',
      count: true,
    },
  ],
  [
    {
      style: 'standard',
      title: 'Five Revenue Leakage Patterns',
      description: 'Detect duplicate payments, invoice mismatches, excessive discounts, refund discrepancies and margin losses.',
    },
    {
      style: 'standard',
      title: 'Machine Learning & Explainability',
      description: 'Uses Isolation Forest, Gradient Boosting, XGBoost model evaluation and SHAP for anomaly detection, risk classification and explainable predictions.',
    },
    {
      style: 'standard',
      title: 'Autonomous AI Investigation Agent',
      description: 'Powered by Ollama, the agent automatically investigates high-risk financial discrepancies, identifies potential root causes and recommends corrective actions for human review.',
      highlight: true,
    },
  ],
  [
    { style: 'blue', title: 'Intelligent Workflow Automation', items: automation },
    { style: 'feature', title: 'Project Links', links: true },
  ],
];

const reveal = {
  hidden: { opacity: 0, y: 18, filter: 'blur(8px)' },
  visible: (delay: number) => ({
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { duration: 0.5, delay },
  }),
};

type ProjectCard = {
  style: string;
  title: string;
  description?: string;
  count?: boolean;
  highlight?: boolean;
  items?: string[];
  links?: boolean;
  tags?: string[];
  image?: { src: string; alt: string };
};

type FeaturedProjectProps = {
  id: string;
  title: ReactNode;
  subtitle: string;
  columns: ProjectCard[][];
  projectLinks: ReadonlyArray<readonly [string, string, typeof Github]>;
  children?: ReactNode;
};

function FeaturedProject({ id, title, subtitle, columns, projectLinks, children }: FeaturedProjectProps) {
  const reduced = useReducedMotion();
  const onScroll = {
    initial: reduced ? false as const : 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount: 0.18 },
    variants: reveal,
  };

  return (
    <section id={id} className="section testimonials testimonials-light" aria-labelledby={`${id}-title`}>
      <div className="shell">
        <header className="section-title">
          <motion.h2 id={`${id}-title`} {...onScroll} custom={0}>{title}</motion.h2>
          <motion.p className="section-description" {...onScroll} custom={0.08}>
            {subtitle}
          </motion.p>
        </header>
        <div className="revenueguard-content">
          <div className="testimonials-grid">
            {columns.map((column, index) => (
              <div className="testimonials-column" key={column[0].title}>
                {column.map(({ style, title, description, count, highlight, items, links, tags, image }) => (
                  <motion.article
                    className={`testimonial-card testimonial-card--${style}${highlight ? " revenueguard-highlight" : ""}`}
                    key={title}
                    {...onScroll}
                    custom={index * 0.08}
                  >
                    {image && <img src={image.src} alt={image.alt} width={900} height={515} loading="lazy"
                      style={{ width: '100%', height: 'auto', borderRadius: 9, border: '1px solid #E9E7EF' }} />}
                    <h3>{count ? <><span className="revenueguard-count">120,900</span> Synthetic Transactions</> : title}</h3>
                    {description && <p>{description}</p>}
                    {items && <ul className="revenueguard-automation">{items.map((item) => <li key={item}>{item}</li>)}</ul>}
                    {tags && <div className="chips">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
                    {links && (
                      <div className="revenueguard-links">
                        {projectLinks.map(([label, href, Icon]) => (
                          <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                            <Icon size={16} aria-hidden="true" /> {label}
                          </a>
                        ))}
                      </div>
                    )}
                  </motion.article>
                ))}
              </div>
            ))}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

export default function RevenueGuardProject() {
  return (
    <FeaturedProject id="testimonials" title={<>RevenueGuard <span>AI</span></>}
      subtitle="AI-Powered Revenue Leakage Detection & Financial Automation Platform"
      columns={revenueColumns} projectLinks={revenueLinks}>
      <RevenueGuardWorkflow />
      <p className="revenueguard-local-note">Automated AI investigations and email delivery run in the local environment.</p>
    </FeaturedProject>
  );
}

const weatherColumns: ProjectCard[][] = [
  [
    {
      style: 'feature',
      title: 'Project Description',
      description: 'An end-to-end weather platform for Nagpur, Pune, Bangalore, Hyderabad, and Mumbai. Its Streamlit dashboard brings together current conditions, a seven-day forecast, hourly temperature and rain charts, and an interactive India map.',
      image: {
        src: '/images/weather-refresh.jpg',
        alt: 'Weather Intelligence Streamlit dashboard showing current conditions, the seven-day forecast, and the India map',
      },
    },
    {
      style: 'lavender',
      title: 'Technology Stack',
      tags: ['Python', 'SQL', 'PostgreSQL', 'Streamlit', 'Pandas', 'NumPy', 'Scikit-learn', 'REST APIs', 'Machine Learning', 'Data Engineering'],
    },
  ],
  [
    {
      style: 'standard',
      title: 'Forecast Accuracy & Anomalies',
      description: 'Evaluates fixed 24-hour forecasts against ERA5 reanalysis using MAE, RMSE, and forecast bias. Flags unusual weather using robust statistical thresholds.',
    },
    {
      style: 'standard',
      title: 'Climate Impact & Seasonal Trends',
      description: 'Tracks air quality with CAMS and urban CO₂ estimates with Climate TRACE. Uses Ridge Regression to model seasonal climate trends.',
    },
    {
      style: 'standard',
      title: 'Floating Weather & Climate Assistant',
      description: 'Available on every dashboard page. It keeps the conversation as you navigate and answers with database-backed weather and climate results.',
    },
  ],
  [
    {
      style: 'blue',
      title: 'Data Pipeline & Reporting',
      items: [
        'Automatically ingests Open-Meteo data and stores structured observations and forecast snapshots in PostgreSQL.',
        'Validates, normalizes, and deduplicates records, with audit logs for pipeline health.',
        'Explores results in interactive Streamlit dashboards with CSV and PDF exports.',
      ],
    },
    { style: 'feature', title: 'Project Links', links: true },
  ],
];

const weatherLinks = [
  ['View GitHub Repository', 'https://github.com/Sanika1223/AI_Powered_Weather_Intelligence-main', Github],
  ['GitDiagram', 'https://gitdiagram.com/Sanika1223/AI_Powered_Weather_Intelligence-main', Network],
  ['Visit', 'https://ai-weather-intelligence-sanika.streamlit.app/', ExternalLink],
] as const;

export function WeatherIntelligenceProject() {
  return (
    <FeaturedProject id="weather-intelligence"
      title={<>AI-Powered Weather Intelligence <span>&amp; Forecast Analytics</span></>}
      subtitle="Live weather, seven-day forecasts, and climate analytics across five Indian cities"
      columns={weatherColumns} projectLinks={weatherLinks} />
  );
}
