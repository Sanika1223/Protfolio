import { BarChart3, Code2, ScanLine } from 'lucide-react';
import './cue-flex-grow-benefits-reveal.css';

const items = [
  { title: 'Freelance Data Annotator', company: 'Shift', time: '6 Months · Jun–Nov 2026 · Remote', Icon: ScanLine,
    tasks: ['Data annotation and categorisation', 'Dataset review and validation', 'Data consistency and quality checks'] },
  { title: 'MIS Executive Intern', company: 'KultureHire', time: '2026 · Remote', Icon: BarChart3,
    tasks: ['Business data collection and organisation', 'Operational reporting', 'KPI dashboards and performance insights'] },
  { title: 'JavaScript Development Intern', company: 'Slash Mark', time: '2026 · Remote', Icon: Code2,
    tasks: ['Interactive frontend components', 'JavaScript, HTML and CSS', 'Debugging and application testing'] },
];

const squarePatterns = [
  [[76, 16, 3], [66, 42, 1], [91, 55, 0], [71, 83, 2]],
  [[76, 16, 3], [28, 44, 3], [65, 51, 3], [16, 66, 2], [92, 62, 0], [38, 91, 1], [52, 84, 0], [74, 84, 2]],
  [[76, 16, 3], [28, 44, 2], [64, 51, 3], [16, 66, 2], [91, 62, 0], [37, 90, 1], [50, 84, 0], [72, 84, 2]],
];

export default function CueFlexGrowBenefitsReveal() {
  return (
    <section id="experience" className="cb-section section" aria-labelledby="cb-title">
      <div className="cb-content shell">
        <header className="cb-header">
          <div>
            <p className="cb-eyebrow">EXPERIENCE</p>
            <h2 id="cb-title">Different experiences.<br />One continuous journey.</h2>
          </div>
        </header>
        <div className="cb-cards">
          {items.map((item, index) => (
            <article key={item.title} className="cb-card" tabIndex={0}
              aria-labelledby={`cb-card-${index}`} aria-describedby={`cb-desc-${index}`}>
              <div className="cb-closed" aria-hidden="true">
                <span className="cb-num">{String(index + 1).padStart(2, '0')}.</span>
                <div className="cb-square-field">
                  {squarePatterns[index].map(([x, y, tone]) => (
                    <span key={`${x}-${y}`} data-tone={tone} style={{ left: `${x}%`, top: `${y}%` }} />
                  ))}
                </div>
                <h3>{item.title}</h3>
              </div>
              <div className="cb-opened">
                <div className="cb-role-icon" aria-hidden="true"><item.Icon size={38} strokeWidth={1.4} /></div>
                <div className="cb-opened-body">
                  <h3 id={`cb-card-${index}`}>{item.title}</h3>
                  <p><strong>{item.company}</strong> · {item.time}</p>
                  <ul id={`cb-desc-${index}`}>
                    {item.tasks.map((task) => <li key={task}>{task}</li>)}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
