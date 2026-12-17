import type { CSSProperties } from 'react';
import './kinetic-dots-loader.css';

export default function KineticDotsLoader() {
  return (
    <div className="kinetic-loader" role="status" aria-label="Loading">
      {[0, 1, 2, 3].map((dot) => (
        <div className="kinetic-track" key={dot} aria-hidden="true"
          style={{ '--kinetic-delay': `${dot * 0.15}s` } as CSSProperties}>
          <div className="kinetic-bounce"><div className="kinetic-dot" /></div>
          <div className="kinetic-ripple" />
          <div className="kinetic-shadow" />
        </div>
      ))}
    </div>
  );
}
