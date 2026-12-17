import { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import './FloatingSkills.css';

const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = Matter;

const labels = [
  'Data Analysis', 'Python', 'SQL', 'Power BI', 'Microsoft Excel',
  'Data Cleaning', 'Data Visualization', 'Data Validation', 'Dashboard Development',
  'PostgreSQL', 'Pandas', 'NumPy', 'Data Reporting', 'Business Intelligence', 'Problem Solving',
  'Matplotlib', 'Seaborn', 'Generative AI', 'Prompt Engineering',
];
const step = 1000 / 60;
const walls = 96;
const positions = [.18, .72, .40, .83, .28, .58, .10, .47, .82, .24, .65, .38, .91, .54, .16, .69, .34, .78, .48];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export default function FloatingSkills() {
  const field = useRef(null);

  useEffect(() => {
    const area = field.current;
    const tags = [...area.querySelectorAll('.physics-tag')];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 });
    let frame = 0;
    let lastTime = 0;
    let accumulated = 0;
    let visible = false;
    let started = false;
    let width = 0;
    let height = 0;
    let elapsed = 0;
    let released = 0;
    let grab = null;
    let bodies = [];

    function paint() {
      bodies.forEach((body, index) => {
        tags[index].style.transform = `translate3d(${body.position.x}px, ${body.position.y}px, 0) translate(-50%, -50%) rotate(${body.angle}rad)`;
        tags[index].style.visibility = index < released ? 'visible' : 'hidden';
      });
    }

    function releaseNext() {
      const body = bodies[released];
      if (!body) return;
      Composite.add(engine.world, body);
      Body.setAngularVelocity(body, (released % 2 ? 1 : -1) * .045);
      Body.setVelocity(body, { x: (released % 3 - 1) * 1.7, y: 0 });
      released += 1;
    }

    function finishGrab(throwTag = false) {
      if (!grab) return;
      Composite.remove(engine.world, grab.joint);
      if (throwTag && performance.now() - grab.time < 85) {
        const velocity = Body.getVelocity(grab.body);
        Body.setVelocity(grab.body, {
          x: clamp(velocity.x * .35 + grab.vx * .65, -25, 25),
          y: clamp(velocity.y * .35 + grab.vy * .65, -25, 25),
        });
      }
      grab.tag.removeAttribute('data-grabbed');
      if (area.hasPointerCapture(grab.id)) area.releasePointerCapture(grab.id);
      grab = null;
    }

    function build() {
      if (width === area.clientWidth && height === area.clientHeight) return;
      width = area.clientWidth;
      height = area.clientHeight;
      if (!width || !height) return;
      finishGrab();
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      const edge = { isStatic: true, restitution: .38, friction: .48 };
      Composite.add(engine.world, [
        Bodies.rectangle(width / 2, -walls / 2, width + 2 * walls, walls, edge),
        Bodies.rectangle(width / 2, height + walls / 2 - 4, width + 2 * walls, walls, edge),
        Bodies.rectangle(-walls / 2, height / 2, walls, height + 2 * walls, edge),
        Bodies.rectangle(width + walls / 2, height / 2, walls, height + 2 * walls, edge),
      ]);
      bodies = tags.map((tag, index) => {
        const w = tag.offsetWidth;
        const h = tag.offsetHeight;
        const x = clamp(width * positions[index], w / 2 + 5, width - w / 2 - 5);
        return Bodies.rectangle(x, h / 2 + 12 + (index % 4) * 27, w, h, {
          chamfer: { radius: h / 2 - 1 },
          angle: (index % 5 - 2) * .15,
          restitution: .36,
          friction: .42,
          frictionAir: .021,
          sleepThreshold: 36,
        });
      });
      released = 0;
      elapsed = 0;
      if (started || reduceMotion.matches) {
        for (let tick = 0; tick < 300; tick++) {
          if (tick % 7 === 0) releaseNext();
          Engine.update(engine, step);
        }
      }
      paint();
    }

    function animate(now) {
      frame = 0;
      if (!visible) return;
      accumulated += lastTime ? Math.min(now - lastTime, 50) : step;
      lastTime = now;
      while (accumulated >= step) {
        elapsed += step;
        if (released < bodies.length && elapsed >= released * 145) releaseNext();
        Engine.update(engine, step);
        accumulated -= step;
      }
      paint();
      if (grab || released < bodies.length || bodies.some((body) => !body.isSleeping)) schedule();
      else lastTime = 0;
    }

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(animate);
    }

    function point(event) {
      const bounds = area.getBoundingClientRect();
      return { x: clamp(event.clientX - bounds.left, 5, width - 5), y: clamp(event.clientY - bounds.top, 5, height - 5) };
    }

    function grabTag(event) {
      if (grab || !event.isPrimary || event.button !== 0) return;
      const tag = event.target.closest('.physics-tag');
      const index = tags.indexOf(tag);
      if (index < 0 || index >= released) return;
      const body = bodies[index];
      const anchor = point(event);
      const joint = Constraint.create({
        pointA: anchor, bodyB: body,
        pointB: { x: anchor.x - body.position.x, y: anchor.y - body.position.y },
        stiffness: .20, damping: .22, length: 0,
      });
      Composite.add(engine.world, joint);
      Sleeping.set(body, false);
      grab = { id: event.pointerId, body, tag, joint, time: performance.now(), vx: 0, vy: 0, ...anchor };
      area.setPointerCapture(event.pointerId);
      tag.dataset.grabbed = 'true';
      schedule();
    }

    function drag(event) {
      if (grab?.id !== event.pointerId) return;
      const anchor = point(event);
      const now = performance.now();
      const factor = step / Math.max(8, now - grab.time);
      grab.vx = grab.vx * .42 + (anchor.x - grab.x) * factor * .58;
      grab.vy = grab.vy * .42 + (anchor.y - grab.y) * factor * .58;
      Object.assign(grab, anchor, { time: now });
      grab.joint.pointA = anchor;
      Sleeping.set(grab.body, false);
    }

    const release = (event) => { if (event.pointerId === grab?.id) finishGrab(event.type === 'pointerup'); };
    function nudge(event) {
      const offsets = { ArrowLeft: [-8, -3], ArrowRight: [8, -3], ArrowUp: [0, -13], ArrowDown: [0, 8] };
      const offset = offsets[event.key];
      const body = bodies[tags.indexOf(event.target)];
      if (!offset || !body) return;
      event.preventDefault();
      Sleeping.set(body, false);
      Body.setVelocity(body, { x: offset[0], y: offset[1] });
      Body.setAngularVelocity(body, offset[0] * .02);
      schedule();
    }

    build();
    const resize = new ResizeObserver(() => { build(); schedule(); });
    resize.observe(area);
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive || started) return;
      width = 0;
      build();
      schedule();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        started = true;
        schedule();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      }
    }, { threshold: .16 });
    intersection.observe(area);
    area.addEventListener('pointerdown', grabTag);
    area.addEventListener('pointermove', drag);
    area.addEventListener('pointerup', release);
    area.addEventListener('pointercancel', release);
    area.addEventListener('lostpointercapture', release);
    area.addEventListener('keydown', nudge);
    return () => {
      alive = false;
      visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      area.removeEventListener('pointerdown', grabTag);
      area.removeEventListener('pointermove', drag);
      area.removeEventListener('pointerup', release);
      area.removeEventListener('pointercancel', release);
      area.removeEventListener('lostpointercapture', release);
      area.removeEventListener('keydown', nudge);
      finishGrab();
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  return <section className="skills-showcase shell" id="skills" aria-labelledby="skills-intro-title">
    <div className="skills-intro">
      <p className="skills-eyebrow">MY SKILLS</p>
      <h2 id="skills-intro-title">The Tools Behind My Analysis.</h2>
      <p className="skills-description">From writing SQL queries and working with Python to building interactive Power BI dashboards, I use a combination of technical and analytical skills to clean, explore, visualize, and interpret data.</p>
      <p className="skills-count">10+ Skills &amp; Tools to Explore</p>
    </div>
    <div className="physics-pile">
      <h3 id="floating-skills-title">What I do — grab one</h3>
      <div className="physics-field" ref={field} role="group" aria-labelledby="floating-skills-title">
        {labels.map((label, index) => <button type="button" className="physics-tag" key={label} data-tone={index % 6}
          aria-label={`${label}. Use arrow keys to nudge.`}>{label}</button>)}
      </div>
    </div>
  </section>;
}
