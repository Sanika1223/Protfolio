import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import KineticDotsLoader from './components/ui/kinetic-dots-loader';

const portfolioModule = import('./App.jsx');
const minimumLoadMs = 5_000;

function Portfolio() {
  const [App, setApp] = useState(null);
  const [failed, setFailed] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const startTime = useRef(null);
  const ready = Boolean(App && minimumElapsed);

  useEffect(() => {
    startTime.current ??= performance.now();
    const remaining = Math.max(0, minimumLoadMs - (performance.now() - startTime.current));
    const timer = window.setTimeout(() => setMinimumElapsed(true), remaining);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    portfolioModule.then(({ default: Component }) => {
      if (mounted) setApp(() => Component);
    }, () => {
      if (mounted) setFailed(true);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShowLoader(false);
      return;
    }
    // Backstop the exit transition if the browser suppresses transitionend.
    const deadline = window.setTimeout(() => setShowLoader(false), 360);
    return () => window.clearTimeout(deadline);
  }, [ready]);

  return <>
    {ready && <App />}
    {showLoader && <div className={`portfolio-loading-screen${ready ? ' is-ready' : ''}`}
      aria-hidden={ready ? true : undefined}
      onTransitionEnd={(event) => {
        if (ready && event.target === event.currentTarget && event.propertyName === 'opacity') setShowLoader(false);
      }}>
      {failed
        ? <div className="portfolio-load-error" role="alert">
          <p>The portfolio couldn’t load.</p>
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        </div>
        : <KineticDotsLoader />}
    </div>}
  </>;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode><Portfolio /></React.StrictMode>
);
