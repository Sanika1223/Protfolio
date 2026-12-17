import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(8px)' },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.5, delay: index * 0.08 },
  }),
};

export function TimelineContent({ as, order = 0, id, className, children }: {
  as: 'h2' | 'p' | 'figure';
  order?: number;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const Element = motion[as];

  return (
    <Element
      id={id}
      className={className}
      initial={reduced ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      variants={variants}
      custom={order}
    >
      {children}
    </Element>
  );
}
