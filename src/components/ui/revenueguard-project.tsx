import { Github, Network } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import './testimonial.css';
import './revenueguard-project.css';
import RevenueGuardWorkflow from './revenueguard-workflow';

const automation = [
  'Ingest and reconcile financial data with Prefect.',
  'Send instant Gmail alerts and generate PDF reports on demand or on a schedule.',
  'Monitor model drift.',
];

const projectLinks = [
  ['View GitHub Repository', 'https://github.com/Sanika1223/RevenueGuard-AI-', Github],
  ['Explore System Architecture (GitDiagram)', 'https://gitdiagram.com/Sanika1223/RevenueGuard-AI-', Network],
] as const;

const columns = [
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

export default function RevenueGuardProject() {
  const reduced = useReducedMotion();
  const onScroll = {
    initial: reduced ? false as const : 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount: 0.18 },
    variants: reveal,
  };

  return (
    <section id="testimonials" className="section testimonials testimonials-light" aria-labelledby="testimonials-title">
      <div className="shell">
        <header className="section-title">
          <motion.h2 id="testimonials-title" {...onScroll} custom={0}>RevenueGuard <span>AI</span></motion.h2>
          <motion.p className="section-description" {...onScroll} custom={0.08}>
            AI-Powered Revenue Leakage Detection &amp; Financial Automation Platform
          </motion.p>
        </header>
        <div className="revenueguard-content">
          <div className="testimonials-grid">
            {columns.map((column, index) => (
              <div className="testimonials-column" key={column[0].title}>
                {column.map(({ style, title, description, count, highlight, items, links }) => (
                  <motion.article
                    className={`testimonial-card testimonial-card--${style}${highlight ? " revenueguard-highlight" : ""}`}
                    key={title}
                    {...onScroll}
                    custom={index * 0.08}
                  >
                    <h3>{count ? <><span className="revenueguard-count">120,900</span> Synthetic Transactions</> : title}</h3>
                    {description && <p>{description}</p>}
                    {items && <ul className="revenueguard-automation">{items.map((item) => <li key={item}>{item}</li>)}</ul>}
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
          <RevenueGuardWorkflow />
          <p className="revenueguard-local-note">Automated AI investigations and email delivery run in the local environment.</p>
        </div>
      </div>
    </section>
  );
}
