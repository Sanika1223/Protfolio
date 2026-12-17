import { UserRound } from 'lucide-react';
import { TimelineContent } from './timeline-animation';
import './testimonial.css';

type Testimonial = {
  quote: string;
  name: string;
  designation: string;
  portrait?: string;
};

const columns = [
  [{ index: 0, style: 'feature' }, { index: 1, style: 'lavender' }],
  [{ index: 2, style: 'standard' }, { index: 3, style: 'standard' }, { index: 4, style: 'standard' }],
  [{ index: 5, style: 'blue' }, { index: 6, style: 'feature' }],
];

export default function Testimonials({ entries = [] }: { entries?: (Testimonial | null)[] }) {
  return (
    <section id="kind-words" className="section testimonials testimonials-light" aria-labelledby="kind-words-title">
      <div className="shell">
        <header className="section-title">
          <TimelineContent as="h2" id="kind-words-title">Kind <span>Words</span></TimelineContent>
          <TimelineContent as="p" className="section-description" order={1}>
            Feedback from people I've worked with.
          </TimelineContent>
        </header>
        <div className="testimonials-grid testimonials-content">
          {columns.map((column, columnIndex) => (
            <div className="testimonials-column" key={column[0].index}>
              {column.map(({ index, style }, rowIndex) => {
                const entry = entries[index];
                return (
                  <TimelineContent
                    as="figure"
                    key={index}
                    className={`testimonial-card testimonial-card--${style}`}
                    order={columnIndex + rowIndex}
                  >
                    {entry ? <blockquote>{entry.quote}</blockquote> : (
                      <div className="testimonial-placeholder">
                        <span>Testimonial placeholder</span>
                        <p>Feedback goes here.</p>
                      </div>
                    )}
                    <figcaption>
                      <div>
                        <strong>{entry?.name ?? 'Name placeholder'}</strong>
                        <span>{entry?.designation ?? 'Designation placeholder'}</span>
                      </div>
                      {entry?.portrait ? <img src={entry.portrait} alt="" loading="lazy" /> : (
                        <span className="testimonial-avatar" role="img" aria-label="Profile image placeholder">
                          <UserRound size={22} aria-hidden="true" />
                        </span>
                      )}
                    </figcaption>
                  </TimelineContent>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
