import { ArrowUpRight } from 'lucide-react';
import './flame-button.css';

export default function FlameButton({
  text = "LET'S CONNECT",
  showArrow = true,
  height = 48,
  textColor = '#17151F',
  borderColor = '#E9E7EF',
  href,
  type = 'button',
  disabled = false,
  className = '',
}) {
  const Element = href ? 'a' : 'button';
  const semantics = href ? { href } : { type, disabled };

  function trackPointer(event) {
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    button.style.setProperty('--flame-x', `${event.clientX - bounds.left}px`);
    button.style.setProperty('--flame-y', `${event.clientY - bounds.top}px`);
  }

  function resetPointer(event) {
    event.currentTarget.style.removeProperty('--flame-x');
    event.currentTarget.style.removeProperty('--flame-y');
  }

  return <Element {...semantics} className={`flame-button ${className}`.trim()}
    style={{ '--flame-height': `${height}px`, '--flame-text': textColor, '--flame-border': borderColor }}
    onPointerEnter={trackPointer} onPointerMove={trackPointer} onPointerDown={trackPointer}
    onPointerLeave={resetPointer} onPointerCancel={resetPointer}>
    <span className="flame-button-glow" aria-hidden="true" />
    <span className="flame-button-label">
      {text}{showArrow && <ArrowUpRight size={16} aria-hidden="true" />}
    </span>
  </Element>;
}
