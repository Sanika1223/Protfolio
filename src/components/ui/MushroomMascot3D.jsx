import './MushroomConversation.css';
import { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import {
  CatmullRomCurve3, Color, Float32BufferAttribute, LatheGeometry, MeshPhysicalMaterial, Quaternion,
  SphereGeometry, TubeGeometry, Vector2, Vector3, MathUtils,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const UP = new Vector3(0, 1, 0);

function profile(points) {
  return new CatmullRomCurve3(points.map(([r, y]) => new Vector3(r, y, 0)));
}

function turn(curve, segments = 64) {
  return new LatheGeometry(curve.getPoints(52).map(({ x, y }) => new Vector2(Math.max(0, x), y)), segments);
}

const capProfile = profile([
  [0, 1.57], [.49, 1.52], [.92, 1.43], [1.29, 1.39], [1.55, 1.42],
  [1.71, 1.46], [1.79, 1.56], [1.78, 1.70], [1.67, 1.95], [1.48, 2.23],
  [1.22, 2.48], [.91, 2.72], [.53, 2.91], [.22, 2.98], [0, 3],
]);
const capGeometry = turn(capProfile, 88);
const capPalette = ['#53C5D7', '#7195ED', '#9256E9'].map((hex) => new Color(hex));
const capPositions = capGeometry.attributes.position;
const capColors = [];
const blended = new Color();
for (let index = 0; index < capPositions.count; index++) {
  // Project diagonally across the cap in model space so the color turns with it.
  const across = capPositions.getX(index) / 1.79;
  const down = (2.16 - capPositions.getY(index)) / .86;
  const t = MathUtils.clamp(.5 + .38 * across + .26 * down, 0, 1);
  const segment = t < .5 ? 0 : 1;
  const weight = MathUtils.smoothstep(t * 2 - segment, 0, 1);
  blended.copy(capPalette[segment]).lerp(capPalette[segment + 1], weight);
  capColors.push(blended.r, blended.g, blended.b);
}
capGeometry.setAttribute('color', new Float32BufferAttribute(capColors, 3));
const undersideGeometry = turn(profile([
  [0, 1.43], [.43, 1.42], [.76, 1.39], [1.07, 1.33], [1.32, 1.29],
  [1.48, 1.33], [1.53, 1.39], [1.42, 1.49], [.90, 1.62], [0, 1.70],
]));
const bodyGeometry = turn(profile([
  [0, .27], [.43, .28], [.78, .39], [1.02, .57], [1.13, .84],
  [1.13, 1.13], [1.04, 1.41], [.83, 1.64], [.51, 1.76], [0, 1.79],
]));
const footGeometry = turn(profile([
  [0, .025], [.18, .026], [.29, .073], [.34, .17], [.33, .29],
  [.26, .42], [.14, .46], [0, .47],
]), 40);
const rounded = new SphereGeometry(1, 32, 24);

const clay = (color, roughness = .36, clearcoat = .23) => new MeshPhysicalMaterial({
  color, roughness, clearcoat, clearcoatRoughness: .26, sheen: .16,
  sheenColor: new Color('#ffe1ce'), envMapIntensity: .55,
});
const capMaterial = clay('#ffffff', .31, .34);
capMaterial.vertexColors = true;
const ivory = clay('#ffead6', .43, .16);
const peach = clay('#F5B58E', .49, .12);
const gillMaterial = clay('#F5B58E', .46, .12);
const white = clay('#fff7f4', .33, .22);
const spotMaterial = clay('#FFFFFF', .33, .22);
const blush = clay('#ff83b4', .31, .29);
const eyeMaterial = clay('#321812', .16, .72);
const smileMaterial = clay('#422019', .32, .18);

const spotDesign = [
  [13.7, 0, .34], [10.3, 0, .32], [9.55, .82, .15], [9.6, -.88, .16],
  [11.8, .63, .20], [11.65, -.67, .16], [8.6, 1.52, .21], [8.55, -1.50, .21],
  [11.1, 1.78, .22], [10.5, -1.87, .24], [9.1, 2.46, .16], [9.3, -2.62, .21],
  [11.5, 2.78, .27], [12.4, -2.28, .15], [8.4, 3.02, .15],
];
const spots = spotDesign.map(([row, angle, radius], index) => {
  const t = row / 14;
  const point = capProfile.getPoint(t);
  const tangent = capProfile.getTangent(t);
  const normal = new Vector3(tangent.y * Math.sin(angle), -tangent.x, tangent.y * Math.cos(angle)).normalize();
  const position = new Vector3(point.x * Math.sin(angle), point.y, point.x * Math.cos(angle))
    .addScaledVector(normal, -.008);
  const orientation = new Quaternion().setFromUnitVectors(UP, normal);
  return { position, orientation, scale: [radius, radius * .29, radius * (index % 3 === 0 ? .81 : .94)] };
});

function sculptGills() {
  const ribs = Array.from({ length: 60 }, (_, index) => {
    const angle = index * Math.PI * 2 / 60;
    const ridge = profile([[.68, 1.41], [.94, 1.345], [1.16, 1.295], [1.35, 1.265], [1.49, 1.36]]);
    const tube = new TubeGeometry(ridge, 10, .036 + (index % 3) * .003, 7, false);
    const vertices = tube.attributes.position;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const center = ridge.getPointAt(t);
      const taper = .18 + .82 * Math.pow(Math.sin(Math.PI * t), .6);
      for (let j = 0; j <= 7; j++) {
        const vertex = i * 8 + j;
        const x = MathUtils.lerp(center.x, vertices.getX(vertex), taper);
        const y = MathUtils.lerp(center.y, vertices.getY(vertex), taper);
        const twist = angle + .057 * (1 - t);
        vertices.setXYZ(vertex, x * Math.cos(twist), y, x * Math.sin(twist));
      }
    }
    tube.computeVertexNormals();
    return tube;
  });
  const geometry = mergeGeometries(ribs);
  ribs.forEach((rib) => rib.dispose());
  return geometry;
}
const gillGeometry = sculptGills();
const smile = new TubeGeometry(profile([
  [-.116, .935], [-.089, .889], [-.045, .865], [0, .86],
  [.045, .865], [.089, .889], [.116, .935],
]), 24, .018, 8, false);

const welcomeMessages = [
  "Hey there! 👋 I'm Sanika.",
  "Welcome to my little corner of the internet!",
  "Curious about what I do?",
  "I've got some interesting things to show you! ✨",
  "Take a look at my skills! Python, SQL, Excel, Power BI, and more. 💻",
  "Have a look around, explore my work, and don't forget to say hello!",
  "Enjoying the tour? You can always reach out. I'd love to connect! 💜",
];

function Character({ pointer, reduced, redraw, reaction }) {
  const figure = useRef(null);
  const head = useRef(null);
  const eyes = useRef([]);
  const mouth = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    return () => { redraw.current = null; };
  }, [redraw]);

  useFrame(({ invalidate }, delta) => {
    redraw.current = invalidate;
    const dt = Math.min(delta, .055);
    if (!reduced) elapsed.current += dt;
    const t = elapsed.current;
    const damp = (current, target) => MathUtils.damp(current, target, reduced ? 12 : 4.5, dt);
    const { x, y } = pointer.current;
    const yaw = x * .77 + (reduced ? 0 : Math.sin(t * .66) * .085);
    const pitch = -.045 - y * .23;
    const sway = reduced ? 0 : Math.sin(t * 1.38) * .048;
    figure.current.rotation.y = damp(figure.current.rotation.y, yaw);
    figure.current.rotation.x = damp(figure.current.rotation.x, pitch);
    figure.current.rotation.z = damp(figure.current.rotation.z, -x * .085);
    const progress = (performance.now() - reaction.current) / 560;
    const bounce = !reduced && progress < 1 ? Math.sin(Math.PI * progress) : 0;
    figure.current.position.y = .10 + sway + bounce * .18;
    figure.current.position.x = reduced ? 0 : Math.sin(t * .72) * .042;
    const breath = reduced ? 0 : Math.sin(t * 1.38) * .013;
    figure.current.scale.set(1 - breath * .6, 1 + breath, 1 - breath * .6);
    head.current.rotation.z = reduced ? 0 : Math.sin(t * .7) * .026 + bounce * Math.sin(Math.min(progress, 1) * 9) * .105;
    const blink = Math.pow(Math.max(0, 1 - Math.abs(t % 4.8 - 3.6) / .15), 1.25);
    eyes.current.forEach((eye) => { if (eye) eye.scale.y = 1 - blink * .93; });
    mouth.current.scale.x = 1 + Math.abs(x) * .13;
    if (!reduced || Math.abs(figure.current.rotation.y - yaw) + Math.abs(figure.current.rotation.x - pitch) + Math.abs(figure.current.rotation.z + x * .085) > .002) invalidate();
  });

  return <group ref={figure} dispose={null} rotation={[-.045, 0, 0]} position={[0, .10, 0]}>
    {[-1, 1].map((side) => <mesh key={side} castShadow geometry={footGeometry} material={ivory}
      position={[side * .375, 0, .26]} scale={[1.04, 1, 1.18]} rotation={[0, side * .19, 0]} />)}
    <mesh castShadow geometry={bodyGeometry} material={ivory} scale={[1, 1, .82]} />
    <group ref={head} position={[0, 1.52, 0]}>
      <group position={[0, -1.52, 0]}>
        <mesh castShadow geometry={capGeometry} material={capMaterial} />
        <mesh geometry={undersideGeometry} material={peach} />
        <mesh geometry={gillGeometry} material={gillMaterial} />
        {spots.map(({ position, orientation, scale }, index) =>
          <mesh key={index} geometry={rounded} material={spotMaterial} position={position} quaternion={orientation} scale={scale} />)}
      </group>
    </group>
    {[-1, 1].map((side, index) => <group key={side}>
      <group ref={(node) => { eyes.current[index] = node; }} position={[side * .445, 1.075, .808]}
        rotation={[0, side * .23, 0]}>
        <mesh geometry={rounded} material={eyeMaterial} scale={[.184, .206, .115]} />
        <mesh geometry={rounded} material={white} scale={[.045, .05, .016]} position={[-.052, .074, .097]} />
        <mesh geometry={rounded} material={white} scale={[.017, .019, .008]} position={[.058, -.052, .102]} />
      </group>
      <mesh geometry={rounded} material={blush} scale={[.165, .133, .055]}
        position={[side * .637, .715, .744]} rotation={[-.09, side * .43, 0]} />
    </group>)}
    <group ref={mouth} position={[0, 0, .924]}>
      <mesh geometry={smile} material={smileMaterial} />
      {[-1, 1].map((side) => <mesh key={side} geometry={rounded} material={smileMaterial}
        position={[side * .116, .935, 0]} scale={[.018, .018, .018]} />)}
    </group>
  </group>;
}

function Studio({ pointer, reduced, redraw, reaction }) {
  return <>
    <ambientLight intensity={.88} />
    <directionalLight position={[-3, 5, 4]} intensity={2.05} color="#fff3f2" />
    <directionalLight position={[4, 2, -2]} intensity={.95} color="#c5ceff" />
    <pointLight position={[1, -.4, 2]} intensity={5.5} distance={5} color="#ffc3ad" />
    <Environment resolution={96} frames={1}>
      <Lightformer intensity={2.7} color="#fff6ee" position={[-3, 4, 6]} scale={[3, 5, 1]} target={[0, 1, 0]} />
      <Lightformer intensity={1.15} color="#c2dbff" position={[4, 2, -2]} scale={[3, 4, 1]} target={[0, 1, 0]} />
    </Environment>
    <Character pointer={pointer} reduced={reduced} redraw={redraw} reaction={reaction} />
    <ContactShadows frames={1} position={[0, -.025, 0]} scale={5.3}
      resolution={128} opacity={.36} blur={2.8} far={2.8} color="#766094" />
  </>;
}

function Placeholder({ unavailable = false }) {
  return <span className="mushroom-placeholder" role="status">
    {unavailable ? '3D preview unavailable on this device' : 'Loading 3D mushroom…'}
  </span>;
}

class CanvasBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? (this.props.fallback ?? <Placeholder unavailable />) : this.props.children; }
}

export default function MushroomMascot3D({ talking = false, fallback, messages = welcomeMessages, contactHref, decorative = false }) {
  const root = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const redraw = useRef(null);
  const reaction = useRef(-Infinity);
  const gesture = useRef(null);
  const [conversation, setConversation] = useState({ index: -1, open: false });

  function advance() {
    reaction.current = performance.now();
    setConversation(({ index }) => ({ index: (index + 1) % messages.length, open: true }));
    redraw.current?.();
  }

  function dismiss() {
    setConversation((current) => ({ ...current, open: false }));
    root.current?.focus({ preventScroll: true });
  }
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReduced(media.matches);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    media.addEventListener('change', updateMotion);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', updateMotion);
    };
  }, []);

  function move(event) {
    if (gesture.current && Math.hypot(event.clientX - gesture.current.x, event.clientY - gesture.current.y) > 10) {
      gesture.current.dragged = true;
    }
    if (event.pointerType === 'touch' && !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current = {
      x: MathUtils.clamp(2 * (event.clientX - bounds.left) / bounds.width - 1, -1, 1),
      y: MathUtils.clamp(1 - 2 * (event.clientY - bounds.top) / bounds.height, -1, 1),
    };
    redraw.current?.();
  }

  function reset() {
    pointer.current = { x: 0, y: 0 };
    redraw.current?.();
  }

  function rotateWithKeys(event) {
    if (talking && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      if (!event.repeat) advance();
      return;
    }
    if (talking && event.key === 'Escape' && conversation.open) {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key === 'Escape' || event.key === 'Home') {
      event.preventDefault();
      reset();
      return;
    }
    const directions = { ArrowLeft: [-.24, 0], ArrowRight: [.24, 0], ArrowUp: [0, .24], ArrowDown: [0, -.24] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    pointer.current = {
      x: MathUtils.clamp(pointer.current.x + direction[0], -1, 1),
      y: MathUtils.clamp(pointer.current.y + direction[1], -1, 1),
    };
    redraw.current?.();
  }

  const stage = <div ref={root} className="mushroom-stage" role={decorative ? undefined : talking ? "button" : "group"} tabIndex={decorative ? undefined : 0}
    aria-label={decorative ? undefined : talking ? "Talk to the mushroom. Use arrow keys to rotate." : "Interactive 3D mushroom mascot. Use arrow keys to rotate and Home to reset."}
    aria-expanded={talking ? conversation.open : undefined}
    onClick={talking ? () => {
      const dragged = gesture.current?.dragged;
      gesture.current = null;
      if (!dragged) advance();
    } : undefined}
    onPointerDown={(event) => {
      if (talking) gesture.current = { x: event.clientX, y: event.clientY, dragged: false };
      if (event.pointerType === 'touch') event.currentTarget.setPointerCapture(event.pointerId);
      move(event);
    }}
    onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}
    onLostPointerCapture={reset} onBlur={reset} onKeyDown={rotateWithKeys}>
    <CanvasBoundary fallback={fallback}>
      <Canvas className="mushroom-canvas" frameloop={visible ? 'demand' : 'never'}
        dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        orthographic camera={{ position: [0, 2.04, 8], zoom: 79, near: .1, far: 25 }}
        onCreated={({ camera, size, invalidate }) => {
          camera.position.y = 1.71;
          camera.lookAt(0, 1.54, 0);
          camera.zoom = size.height / 3.65;
          camera.updateProjectionMatrix();
          invalidate();
        }}
        fallback={fallback ?? <Placeholder unavailable />}>
        <FitCamera />
        <Studio pointer={pointer} reduced={reduced} redraw={redraw} reaction={reaction} />
      </Canvas>
    </CanvasBoundary>
  </div>;

  if (!talking) return stage;
  return <div className="mushroom-conversation">
    {stage}
    <div className="mushroom-dialogue" aria-live="polite" aria-atomic="true">
      {conversation.open && <div className="mushroom-bubble" key={conversation.index}>
        <p>{messages[conversation.index]}</p>
        {contactHref && <a className="mushroom-contact" href={contactHref} onClick={dismiss}>Visit Contact</a>}
        <button type="button" aria-label="Close message" onClick={dismiss}
          onKeyDown={(event) => { if (event.key === 'Escape') dismiss(); }}>×</button>
      </div>}
    </div>
  </div>;
}

function FitCamera() {
  useFrame(({ camera, size }) => {
    const zoom = Math.min(size.height / 3.67, size.width / 4.05);
    if (camera.zoom === zoom) return;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  });
  return null;
}
