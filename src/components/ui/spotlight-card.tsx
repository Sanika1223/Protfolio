import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import './spotlight-card.css';

const glowColors = {
  blue: '#7195ED',
  purple: '#9256E9',
  green: '#80C596',
  red: '#EA8794',
  orange: '#E9A871',
  lavender: '#B6A0FF',
  warm: '#FF5CAD',
  cyan: '#35E0D0',
};

const sizes = {
  sm: [192, 256],
  md: [256, 320],
  lg: [320, 384],
};

interface GlowCardProps {
  children: ReactNode;
  as?: 'div' | 'article';
  className?: string;
  glowColor?: keyof typeof glowColors;
  size?: keyof typeof sizes;
  width?: string | number;
  height?: string | number;
  customSize?: boolean;
}

export function GlowCard({
  children, as: Element = 'div', className = '', glowColor = 'blue',
  size = 'md', width, height, customSize = false,
}: GlowCardProps) {
  const style = {
    '--spotlight-color': glowColors[glowColor],
    '--spotlight-edge-color': glowColor === 'cyan' ? '#75F3E8' : glowColors[glowColor],
    width: width ?? (customSize ? undefined : sizes[size][0]),
    height: height ?? (customSize ? undefined : sizes[size][1]),
  } as CSSProperties;

  function trackPointer(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'touch') return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
    card.dataset.spotlightActive = 'true';
  }

  function clearSpotlight(event: PointerEvent<HTMLElement>) {
    delete event.currentTarget.dataset.spotlightActive;
  }

  return <Element className={`spotlight-card ${className}`.trim()} style={style} data-glow-color={glowColor}
    onPointerEnter={trackPointer} onPointerMove={trackPointer}
    onPointerLeave={clearSpotlight} onPointerCancel={clearSpotlight}>
    {(glowColor === 'cyan' || glowColor === 'warm') && <span className="spotlight-card-halo" aria-hidden="true" />}
    {children}
  </Element>;
}
