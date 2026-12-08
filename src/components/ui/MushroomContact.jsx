
import { useState } from 'react';
import './MushroomContact.css';

export default function MushroomContact() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mushroom-widget">
      {isOpen && (
        <div className="mushroom-panel">
          <button
            className="panel-close"
            onClick={() => setIsOpen(false)}
            aria-label="Close contact panel"
          >
            ×
          </button>

          <p className="panel-eyebrow">LET'S CONNECT ✨</p>
          <h3>Say hello!</h3>
          <p className="panel-description">
            I'd love to connect and explore new opportunities.
          </p>

          <a href="mailto:paratesanika@gmail.com">
            <span>Email</span>
            paratesanika@gmail.com
          </a>

          <a
            href="https://www.linkedin.com/in/sanika-parate-665b6130a/"
            target="_blank"
            rel="noreferrer"
          >
            <span>LinkedIn</span>
            Connect with me ↗
          </a>

          <a
            href="https://github.com/Sanika1223"
            target="_blank"
            rel="noreferrer"
          >
            <span>GitHub</span>
            View my projects ↗
          </a>
        </div>
      )}

      <button
        className="mushroom-contact"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open contact details"
        aria-expanded={isOpen}
      >
        <span className="mushroom">
          <span className="mushroom-cap">
            <i className="spot spot-one" />
            <i className="spot spot-two" />
            <i className="spot spot-three" />
          </span>

          <span className="mushroom-face">
            <i className="mushroom-eye left-eye" />
            <i className="mushroom-eye right-eye" />
            <i className="mushroom-blush left-blush" />
            <i className="mushroom-blush right-blush" />
            <i className="mushroom-smile" />
          </span>

          <span className="mushroom-stem" />
        </span>
      </button>
    </div>
  );
}
