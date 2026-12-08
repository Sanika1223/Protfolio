import * as React from 'react';

export const GooeyLoader = React.forwardRef(function GooeyLoader(
  {
    className = '',
    primaryColor,
    secondaryColor,
    borderColor,
    ...props
  },
  ref
) {
  const style = {
    '--gooey-primary-color': primaryColor || 'hsl(var(--primary))',
    '--gooey-secondary-color': secondaryColor || 'hsl(var(--secondary))',
    '--gooey-border-color': borderColor || 'hsl(var(--border))',
  };

  return (
    <div
      ref={ref}
      className={`gooey-loader-root ${className}`.trim()}
      style={style}
      role="status"
      aria-label="Loading"
      {...props}
    >
      <svg className="gooey-loader-svg" aria-hidden="true">
        <defs>
          <filter id="gooey-loader-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 48 -7"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <style>{`
        .gooey-loader-root {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
        }
        .gooey-loader-svg {
          position: absolute;
          width: 0;
          height: 0;
        }
        .gooey-loader-track {
          width: 12em;
          height: 3em;
          position: relative;
          overflow: hidden;
          border-bottom: 8px solid var(--gooey-border-color);
          filter: url(#gooey-loader-filter);
        }
        .gooey-loader-track::before,
        .gooey-loader-track::after {
          content: '';
          position: absolute;
          border-radius: 50%;
        }
        .gooey-loader-track::before {
          width: 22em;
          height: 18em;
          background-color: var(--gooey-primary-color);
          left: -2em;
          bottom: -18em;
          animation: gooey-loader-wee1 2s linear infinite;
        }
        .gooey-loader-track::after {
          width: 16em;
          height: 12em;
          background-color: var(--gooey-secondary-color);
          left: -4em;
          bottom: -12em;
          animation: gooey-loader-wee2 2s linear infinite 0.75s;
        }
        @keyframes gooey-loader-wee1 {
          0% { transform: translateX(-10em) rotate(0deg); }
          100% { transform: translateX(7em) rotate(180deg); }
        }
        @keyframes gooey-loader-wee2 {
          0% { transform: translateX(-8em) rotate(0deg); }
          100% { transform: translateX(8em) rotate(180deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .gooey-loader-track::before,
          .gooey-loader-track::after { animation-duration: 4s; }
        }
      `}</style>
      <div className="gooey-loader-track" />
    </div>
  );
});

GooeyLoader.displayName = 'GooeyLoader';
