import "./scatter-list.css";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * The elastic layer under Scatter List. The entries' text is drawn again on a WebGL canvas (the DOM copy turns
 * transparent but stays for links, hover, focus and screen readers), each entry on a fine mesh. Every entry has a
 * follower on a spring that chases it; the gap between the two is how far the entry stretches. The front of the text
 * moves with the entry, the back trails behind by the gap and the top and bottom edges a little more, so a gliding
 * title bends like a sheet pulled through water, with a light motion blur along the stretch. When the entry stops the
 * spring pulls the text back together, a touch past and back, and it rests crisp, pixel for pixel on the DOM text.
 * It runs only while something moves.
 */

export type ElasticSettings = { stretch: number; blur: number; aberration: number };

const VERT = `#version 300 es
in vec2 aPos;
uniform vec4 uRect;  // device pixels from the top left: x, y, width, height
uniform vec4 uSlot;  // the entry's slot in the atlas: u0, v0, u1, v1
uniform vec2 uView;
uniform vec2 uLead;  // how far the entry is ahead of its follower, device pixels, y down
uniform float uBack; // this copy's extra trail, for the motion blur
out vec2 vUv;
void main() {
  vec2 local = aPos * uRect.zw;
  vec2 p = uRect.xy + local;
  float len = length(uLead);
  if (len > 0.001) {
    vec2 dir = uLead / len;
    vec2 side = vec2(-dir.y, dir.x);
    vec2 c = local - uRect.zw * 0.5;
    // How far back along the motion a point is (0 at the front, 1 at the back), and how far out to the side.
    float along = 0.5 * (abs(dir.x) * uRect.z + abs(dir.y) * uRect.w);
    float across = 0.5 * (abs(side.x) * uRect.z + abs(side.y) * uRect.w);
    float t = clamp(0.5 - dot(c, dir) / (2.0 * along), 0.0, 1.0);
    float s = clamp(dot(c, side) / across, -1.0, 1.0);
    // The back trails most, the edges a little more than the middle, so the text bows as it's pulled.
    float lag = t * t * 0.85 + s * s * 0.15 * (0.4 + 0.6 * t);
    p -= uLead * (lag + uBack);
  }
  vUv = mix(uSlot.xy, uSlot.zw, aPos);
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uAtlas;
uniform float uAlpha;
uniform vec2 uSplit; // the chromatic split, in atlas units: red one way along the stretch, blue the other
out vec4 o;
void main() {
  vec4 r = texture(uAtlas, vUv + uSplit);
  vec4 g = texture(uAtlas, vUv);
  vec4 b = texture(uAtlas, vUv - uSplit);
  o = vec4(r.r, g.g, b.b, max(r.a, max(g.a, b.a))) * uAlpha;
}`;

const PAD = 8; // device pixels around each entry in the atlas, for glyphs that overhang their box
const GX = 32; // mesh columns
const GY = 8; // mesh rows
const COPIES = 8; // copies drawn along the stretch for the motion blur

type Slot = { x: number; y: number; w: number; h: number };

export function createElasticLayer(box: HTMLElement, canvas: HTMLCanvasElement, list: HTMLElement, entries: HTMLElement[], settings: () => ElasticSettings) {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("ScatterList shader:", gl.getShaderInfoLog(s));
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  const u = Object.fromEntries(["uRect", "uSlot", "uView", "uLead", "uBack", "uAtlas", "uAlpha", "uSplit"].map((n) => [n, gl.getUniformLocation(prog, n)]));

  // One mesh for every entry: a grid from 0 to 1, fine enough to bend smoothly.
  const verts: number[] = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) verts.push(x / GX, y / GY);
  const idx: number[] = [];
  for (let y = 0; y < GY; y++)
    for (let x = 0; x < GX; x++) {
      const a = y * (GX + 1) + x;
      idx.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1);
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

  // The text's colour comes from the field (the list itself turns transparent, so never read it from there); focus
  // rings keep it through --ink.
  const ink = getComputedStyle(box).color;
  list.style.setProperty("--ink", ink);


  let W = 0;
  let H = 0;
  let dpr = 1;
  const atlas = gl.createTexture()!;
  let atlasW = 1;
  let atlasH = 1;
  let slots: Slot[] = [];

  // Each entry's text drawn into one atlas at the screen's pixel density, word by word where the DOM put each word, so
  // the canvas copy lines up with the real text exactly.
  const paintAtlas = () => {
    const c = document.createElement("canvas");
    const sizes = entries.map((el) => ({ w: Math.ceil(el.offsetWidth * dpr) + PAD * 2, h: Math.ceil(el.offsetHeight * dpr) + PAD * 2 }));
    const width = Math.min(4096, Math.max(1024, ...sizes.map((s) => s.w)));
    let x = 0;
    let y = 0;
    let row = 0;
    slots = sizes.map((s) => {
      if (x + s.w > width) {
        x = 0;
        y += row;
        row = 0;
      }
      const slot = { x, y, w: s.w, h: s.h };
      x += s.w;
      row = Math.max(row, s.h);
      return slot;
    });
    atlasW = width;
    atlasH = Math.max(1, y + row);
    c.width = atlasW;
    c.height = atlasH;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.textBaseline = "alphabetic";
    const range = document.createRange();
    entries.forEach((el, i) => {
      const at = el.getBoundingClientRect();
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const cs = getComputedStyle(node.parentElement!);
        const size = parseFloat(cs.fontSize);
        g.fillStyle = node.parentElement?.classList.contains("scatter-title") ? ink : cs.color;
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${size * dpr}px ${cs.fontFamily}`;
        const track = parseFloat(cs.letterSpacing) || 0;
        if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${track * dpr}px`;
        const content = node.textContent ?? "";
        for (const m of content.matchAll(/\S+/g)) {
          range.setStart(node, m.index!);
          range.setEnd(node, m.index! + m[0].length);
          const r = range.getClientRects()[0];
          if (!r) continue;
          const mt = g.measureText(m[0]);
          const asc = mt.fontBoundingBoxAscent / dpr;
          const desc = mt.fontBoundingBoxDescent / dpr;
          const base = r.top - at.top + (r.height - asc - desc) / 2 + asc;
          g.fillText(m[0], slots[i].x + PAD + (r.left - at.left) * dpr, slots[i].y + PAD + base * dpr);
        }
      }
    });
    range.detach();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  // Where each entry is right now, in CSS pixels, and how strongly it shows (the opening fade).
  const place = (el: HTMLElement) => {
    const h = el.offsetHeight;
    const x = Number(gsap.getProperty(el, "x")) || 0;
    const y = (Number(gsap.getProperty(el, "y")) || 0) + ((Number(gsap.getProperty(el, "yPercent")) || 0) * h) / 100;
    const o = Number(gsap.getProperty(el, "opacity"));
    return { x, y: y + (parseFloat(el.style.translate.split(" ")[1]) || 0), w: el.offsetWidth, h, o: Number.isFinite(o) ? o : 1 };
  };

  // Every entry rests at full white. Hovering or focusing one keeps it white and fades the rest to grey, eased like the
  // DOM version.
  const DIM = 0.55;
  const FADE = 0.3; // seconds, on an ease in and out
  const glow = entries.map(() => ({ now: 1, from: 1, goal: 1, t0: 0 }));
  const lit = new Set<number>();
  const relight = () => {
    const t = performance.now();
    glow.forEach((g, k) => {
      const goal = lit.size === 0 || lit.has(k) ? 1 : DIM;
      if (goal === g.goal) return;
      // Start the new fade from wherever the last one had got to, so quick hovers never jump.
      g.from = g.now;
      g.goal = goal;
      g.t0 = t;
    });
    kick(FADE * 1000 + 200);
  };
  const lights = entries.map((el, i) => {
    const on = () => (lit.add(i), relight());
    const off = () => {
      if (el.matches(":hover") || el.matches(":focus-within")) return;
      lit.delete(i);
      relight();
    };
    el.addEventListener("pointerenter", on);
    el.addEventListener("pointerleave", off);
    el.addEventListener("focusin", on);
    el.addEventListener("focusout", off);
    return () => {
      el.removeEventListener("pointerenter", on);
      el.removeEventListener("pointerleave", off);
      el.removeEventListener("focusin", on);
      el.removeEventListener("focusout", off);
    };
  });

  // Each entry's follower, on a spring a little under critical damping: it trails a gliding entry, which is the
  // stretch, and swings a touch past when the entry stops, which is the snap back.
  const follow = entries.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, fresh: true }));
  const K = 96;
  const C = 2 * Math.sqrt(K) * 0.62;
  const spring = (dt: number) => {
    let moving = false;
    entries.forEach((el, i) => {
      const p = place(el);
      const f = follow[i];
      // A jump (a re-deal on resize) moves the follower with it instead of stretching across the screen.
      if (f.fresh || Math.hypot(p.x - f.x, p.y - f.y) > 600) {
        f.x = p.x;
        f.y = p.y;
        f.vx = f.vy = 0;
        f.fresh = false;
        return;
      }
      const n = Math.ceil(dt / (1 / 240));
      const h = dt / n;
      for (let k = 0; k < n; k++) {
        f.vx += (K * (p.x - f.x) - C * f.vx) * h;
        f.vy += (K * (p.y - f.y) - C * f.vy) * h;
        f.x += f.vx * h;
        f.y += f.vy * h;
      }
      if (Math.abs(p.x - f.x) + Math.abs(p.y - f.y) > 0.05 || Math.abs(f.vx) + Math.abs(f.vy) > 0.5) moving = true;
    });
    return moving;
  };

  const show = () => {
    const { stretch, blur, aberration } = settings();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    // Added up, so the motion blur's copies average out; entries rarely overlap.
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.uniform1i(u.uAtlas, 0);
    gl.uniform2f(u.uView, canvas.width, canvas.height);
    entries.forEach((el, i) => {
      const s = slots[i];
      if (!s) return;
      const p = place(el);
      const a = p.o * glow[i].now;
      if (a <= 0.001) return;
      const f = follow[i];
      // The stretch: about half the spring's lag, kept within the entry's height.
      let lx = (p.x - f.x) * 0.5 * stretch;
      let ly = (p.y - f.y) * 0.5 * stretch;
      const len = Math.hypot(lx, ly);
      const most = p.h * Math.max(stretch, 0.01);
      if (len > most) {
        lx *= most / len;
        ly *= most / len;
      }
      gl.uniform4f(u.uRect, Math.round(p.x * dpr) - PAD, Math.round(p.y * dpr) - PAD, s.w, s.h);
      gl.uniform4f(u.uSlot, s.x / atlasW, s.y / atlasH, (s.x + s.w) / atlasW, (s.y + s.h) / atlasH);
      gl.uniform2f(u.uLead, lx * dpr, ly * dpr);
      // Chromatic aberration while it moves: the colours split along the stretch, growing with it up to a few pixels
      // (inside the atlas padding), and close to nothing as the entry lands.
      const stretched = Math.hypot(lx, ly) * dpr;
      const split = Math.min(stretched * 0.12 * aberration, 6);
      gl.uniform2f(u.uSplit, stretched > 0.001 ? (lx * dpr / stretched) * split / atlasW : 0, stretched > 0.001 ? (ly * dpr / stretched) * split / atlasH : 0);
      const copies = Math.hypot(lx, ly) > 0.5 && blur > 0 ? COPIES : 1;
      gl.uniform1f(u.uAlpha, a / copies);
      for (let k = 0; k < copies; k++) {
        gl.uniform1f(u.uBack, copies > 1 ? (k / (copies - 1)) * 0.22 * blur : 0);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
    });
    gl.disable(gl.BLEND);
  };

  const layout = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    follow.forEach((f) => (f.fresh = true));
    paintAtlas();
  };

  // The loop rides GSAP's ticker, so it draws after the tweens have moved the entries, and runs only while something
  // moves: a shuffle, a hover, and until every entry has sprung back. Then nothing until the next input.
  let busyUntil = 0;
  let running = false;
  let visible = true;
  let then = 0;
  let disposed = false;
  const tick = () => {
    const now = performance.now();
    const dt = Math.min(1 / 20, Math.max(1 / 240, (now - then) / 1000));
    then = now;
    let glowing = false;
    glow.forEach((g) => {
      const p = Math.min(1, (now - g.t0) / (FADE * 1000));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // cubic in and out
      g.now = g.from + (g.goal - g.from) * e;
      if (p < 1) glowing = true;
    });
    const moving = spring(dt);
    if (!visible || (now > busyUntil && !moving && !glowing)) {
      gsap.ticker.remove(tick);
      running = false;
      glow.forEach((g) => (g.now = g.goal));
      follow.forEach((f) => (f.fresh = true));
      spring(dt);
    }
    if (running) show();
    else {
      list.style.opacity = "";
      canvas.style.visibility = "hidden";
    }
  };
  const kick = (ms: number) => {
    const now = performance.now();
    busyUntil = Math.max(busyUntil, now + ms);
    if (running || !visible || disposed) return;
    running = true;
    list.style.opacity = "0";
    canvas.style.visibility = "visible";
    then = now;
    gsap.ticker.add(tick);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) show();
  });
  io.observe(box);

  layout();
  show();
  document.fonts.ready.then(() => {
    if (disposed) return;
    paintAtlas();
    show();
  });

  return {
    /** Keep the layer drawing for at least this long. */
    kick,
    /** Size everything again, after the field has been resized. */
    resize() {
      layout();
      show();
    },
    dispose() {
      disposed = true;
      gsap.ticker.remove(tick);
      io.disconnect();
      lights.forEach((off) => off());
      list.style.opacity = "";
      canvas.style.visibility = "hidden";
      list.style.removeProperty("--ink");
      // Free what we made, but keep the context: React's dev double mount hands the same canvas back.
      gl.deleteTexture(atlas);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
  };
}

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type ScatterItem = {
  title: string;
  /** A line under the title. */
  note?: string;
  category?: string;
  href?: string;
};

type Props = {
  items: ScatterItem[];
  /** How long a shuffle takes, in seconds. */
  duration?: number;
  /** Draw the text on an elastic layer (WebGL): a gliding title stretches and bows along its path, with a light motion
   *  blur, and springs back crisp when it lands. Off, or without WebGL, the plain text glides. */
  elastic?: boolean;
  /** How far a gliding entry stretches, 0 to 2. */
  stretch?: number;
  /** How much motion blur along the stretch, 0 to 2. */
  blur?: number;
  /** How far the colours split apart while an entry moves, 0 to 2. */
  aberration?: number;
  /** Show the Scatter and List switch in the top right corner. */
  toggle?: boolean;
  scrollLength?: number;
  /** Anything to show over the field, like a heading. */
  children?: ReactNode;
  className?: string;
};

/** The hidden grid the entries are dealt into, by screen width: columns and rows. */
const grid = (width: number, count: number) => {
  const columns = width >= 850 && count >= 5 ? 3 : width >= 530 && count > 1 ? 2 : 1;
  return [columns, Math.ceil(count / columns)];
};

/**
 * A list scattered across one screen. On arrival every entry is dealt out from one point to its own cell of a hidden
 * grid, so none overlap; a scroll, a swipe or a click on the empty field deals them all again and they glide there
 * together. The List switch groups entries by category, and the Scatter switch sends them back to the field.
 */
export function ScatterList({ items, duration = 1, elastic = true, stretch = 1, blur = 1, aberration = 1, toggle = true, scrollLength = 0, children, className = "" }: Props) {
  const [mode, setMode] = useState<"scatter" | "list">("scatter");
  const api = useRef<{ arrange: (to: "scatter" | "list") => void } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const settings = useRef({ stretch, blur, aberration, duration });
  useEffect(() => {
    settings.current = { stretch, blur, aberration, duration };
  });
  // Set up again only when the entries really change, not whenever a parent hands over a new array.
  const itemsKey = items.map((it) => `${it.title}\u0000${it.note ?? ""}\u0000${it.href ?? ""}\u0000${it.category ?? ""}`).join("\u0001");

  useGSAP(
    () => {
      const box = field.current!;
      const entries = gsap.utils.toArray<HTMLElement>("[data-entry]", box);
      const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
      const reduced = motionPreference.matches;
      let busy = false;
      let last = 0;

      // A new deal: shuffle the cells, then put each entry at a random spot inside its cell, inset from the edges.
      const deal = () => {
        const W = box.clientWidth;
        const H = box.clientHeight;
        const [cols, rows] = grid(W, entries.length);
        const padX = W * 0.02;
        const top = 54;
        const cw = (W - padX * 2) / cols;
        const ch = (H - top - H * 0.04) / rows;
        const slots = cols === 3 && entries.length === 7 ? [0, 2, 3, 4, 5, 6, 8] : [...Array(cols * rows).keys()];
        const cells = gsap.utils.shuffle(slots);
        return entries.map((el, i) => {
          const c = cells[i % cells.length];
          const room = Math.max(0, cw - el.offsetWidth - 12);
          const roomY = Math.max(0, ch - el.offsetHeight - 8);
          return { x: padX + (c % cols) * cw + Math.random() * room, y: top + Math.floor(c / cols) * ch + Math.random() * roomY };
        });
      };

      const categories = ["Education", "Certification"];
      let layout: "scatter" | "list" = "scatter";
      const ordered = () => {
        const width = box.clientWidth;
        const inset = width * 0.02;
        const stacked = width < 530;
        const columnWidth = stacked ? width - inset * 2 : width * 0.45;
        const positions: { x: number; y: number }[] = [];
        let top = 54;

        entries.forEach((entry) => { entry.style.width = `${columnWidth}px`; });
        let bottom = top;
        categories.forEach((category, column) => {
          const x = inset + (stacked ? 0 : column * width * 0.5);
          let y = top;

          entries.forEach((entry, index) => {
            if (entry.dataset.category !== category) return;
            positions[index] = { x, y };
            y += entry.offsetHeight + 20;
          });
          bottom = Math.max(bottom, y);
          if (stacked) top = y + 10;
        });
        box.style.height = `${bottom + 12}px`;
        return positions;
      };
      const spots = () => (layout === "list" ? ordered() : deal());

      // The elastic layer, unless it's off, motion is reduced or WebGL can't run it; then the plain text glides.
      entries.forEach((el) => gsap.set(el, { opacity: 0 }));
      const layer = elastic && !reduced ? createElasticLayer(box, canvas.current!, list.current!, entries, () => settings.current) : null;
      // Drift is a small offset around each dealt position, independent of the layout tweens.
      const offsets = entries.map(() => ({ x: 0, y: 0, rotation: 0 }));
      let frame = 0;
      let driftStart = 0;
      const float = (now: number) => {
        if (!driftStart) driftStart = now;
        const t = (now - driftStart) / 1000;
        const gain = Math.min(1, t / 1.2);
        entries.forEach((el, index) => {
          const phase = index * 1.7;
          const offset = offsets[index];
          offset.x = Math.sin(t * (0.66 + index * 0.04) + phase) * 4 * gain;
          offset.y = Math.sin(t * (0.85 + index * 0.035) + phase * 2) * 5 * gain;
          offset.rotation = Math.sin(t * 0.72 + phase) * 0.85 * gain;
          el.style.translate = `${offset.x}px ${offset.y}px`;
          el.style.rotate = `${offset.rotation}deg`;
        });
        frame = requestAnimationFrame(float);
      };
      const stopFloating = (carryPosition = false) => {
        cancelAnimationFrame(frame);
        frame = driftStart = 0;
        entries.forEach((el, index) => {
          const offset = offsets[index];
          if (carryPosition && (offset.x || offset.y || offset.rotation)) {
            gsap.set(el, {
              x: Number(gsap.getProperty(el, "x")) + offset.x,
              y: Number(gsap.getProperty(el, "y")) + offset.y,
              rotation: offset.rotation,
            });
          }
          offset.x = offset.y = offset.rotation = 0;
          el.style.translate = "";
          el.style.rotate = "";
        });
      };
      const syncFloating = () => {
        if (layout !== "scatter" || !inView || motionPreference.matches) stopFloating();
        else if (!frame) frame = requestAnimationFrame(float);
      };

      // Arrival, once the field has its real size: every entry is dealt out from one point near the middle, one after
      // another, and stretches as it flies to its spot.
      const arrive = () => {
        const first = deal();
        const arrivalDuration = settings.current.duration * 1.2;
        if (reduced) return void entries.forEach((el, i) => gsap.set(el, { ...first[i], opacity: 1 }));
        const W = box.clientWidth;
        const H = box.clientHeight;
        entries.forEach((el) => gsap.set(el, { x: W / 2 - el.offsetWidth / 2, y: H * 0.5 - el.offsetHeight / 2 }));
        busy = true;
        entries.forEach((el, i) => {
          gsap.to(el, { opacity: 1, duration: 0.25, ease: "power1.out", delay: 0.2 + i * 0.07 });
          gsap.to(el, { ...first[i], duration: arrivalDuration, ease: "power4.out", delay: 0.2 + i * 0.07, onComplete: i === entries.length - 1 ? () => (busy = false) : undefined });
        });
        layer?.kick(200 + entries.length * 70 + arrivalDuration * 1000 + 400);
      };

      // Every shuffle moves them all together, a touch apart, on a soft in-and-out ease.
      const shuffle = () => {
        if (busy) return;
        busy = true;
        last = performance.now();
        const { duration } = settings.current;
        if (layout === "list") {
          layout = "scatter";
          setMode("scatter");
          entries.forEach((entry) => { entry.style.width = ""; });
          box.style.height = "";
          pin?.scrollTrigger?.enable(false, true);
          syncFloating();
          layer?.resize();
        }
        const next = deal();
        if (reduced) {
          busy = false;
          entries.forEach((el, i) => gsap.set(el, next[i]));
          return;
        }
        entries.forEach((el, i) =>
          gsap.to(el, { ...next[i], rotation: 0, duration, ease: "power3.inOut", delay: i * 0.015, onComplete: i === entries.length - 1 ? () => (busy = false) : undefined }),
        );
        layer?.kick(duration * 1000 + entries.length * 15 + 300);
      };

      // Scatter to list and back: a longer flight, one entry after another in reading order.
      api.current = {
        arrange: (to) => {
          if (to === layout) return;
          if (busy) {
            gsap.killTweensOf(entries);
            gsap.set(entries, { opacity: 1 });
            busy = false;
          }
          if (to === "scatter") return void shuffle();
          layout = "list";
          stopFloating(true);
          pin?.scrollTrigger?.disable(true);
          setMode("list");
          const next = ordered();
          layer?.resize();
          if (reduced) return void entries.forEach((el, i) => gsap.set(el, next[i]));
          busy = true;
          last = performance.now();
          const d = settings.current.duration * 1.25;
          entries.forEach((el, i) =>
            gsap.to(el, { ...next[i], rotation: 0, duration: d, ease: "power3.inOut", delay: i * 0.035, onComplete: i === entries.length - 1 ? () => (busy = false) : undefined }),
          );
          layer?.kick(d * 1000 + entries.length * 35 + 300);
        },
      };

      // Shuffle on wheel gestures while leaving page scrolling available.
      const onWheel = () => {
        if (layout === "scatter" && performance.now() - last > settings.current.duration * 1000 * 0.9) shuffle();
      };
      let startY = 0;
      const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
      const onTouchEnd = (e: TouchEvent) => {
        if (layout === "scatter" && Math.abs(e.changedTouches[0].clientY - startY) > 40) shuffle();
      };
      const onClick = (e: MouseEvent) => {
        if (layout === "scatter" && !(e.target as HTMLElement).closest("[data-entry],[data-switch]")) shuffle();
      };
      // The first size starts the arrival; any later resize lays them out again in place.
      let sized = false;
      let previousWidth = box.clientWidth;
      let hasArrived = false;
      let inView = false;
      const tryArrival = () => {
        if (!inView || hasArrived || !sized) return;
        hasArrived = true;
        if (layout === "scatter" && !busy) arrive();
      };
      const view = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        tryArrival();
        syncFloating();
      });
      view.observe(box);
      const ro = new ResizeObserver(() => {
        const widthChanged = previousWidth !== box.clientWidth;
        previousWidth = box.clientWidth;
        if (!sized) {
          sized = true;
          layer?.resize();
          tryArrival();
          return;
        }
        if (!hasArrived || !widthChanged) {
          layer?.resize();
          return;
        }
        gsap.killTweensOf(entries);
        busy = false;
        const next = spots();
        entries.forEach((el, i) => gsap.set(el, { ...next[i], rotation: 0, opacity: 1 }));
        layer?.resize();
      });
      ro.observe(box);
      if (!scrollLength) box.addEventListener("wheel", onWheel, { passive: true });
      const scroll = { progress: 0 };
      const pin = scrollLength > 0 && !reduced ? gsap.to(scroll, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: box,
          pin: box,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.75,
          start: () => box.offsetHeight > window.innerHeight - 88 ? "bottom 96%" : "top 88px",
          end: () => `+=${Math.round(box.offsetHeight * scrollLength)}`,
          invalidateOnRefresh: true,
        },
      }) : null;
      const arrange = api.current.arrange;
      api.current.arrange = (to) => {
        if (to === layout) return;
        // Rebuilding the pin changes document height. Keep the switch in the same viewport position
        // and prevent the site's smooth-scroll rule from animating ScrollTrigger's internal scroll resets.
        const root = document.documentElement;
        const previousBehavior = root.style.scrollBehavior;
        const top = box.getBoundingClientRect().top;
        root.style.scrollBehavior = "auto";
        try {
          arrange(to);
          const shift = box.getBoundingClientRect().top - top;
          if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });
        } finally {
          root.style.scrollBehavior = previousBehavior;
        }
      };
      motionPreference.addEventListener("change", syncFloating);
      box.addEventListener("touchstart", onTouchStart, { passive: true });
      box.addEventListener("touchend", onTouchEnd, { passive: true });
      box.addEventListener("click", onClick);
      return () => {
        stopFloating();
        motionPreference.removeEventListener("change", syncFloating);
        pin?.scrollTrigger?.kill();
        pin?.kill();
        box.style.height = "";
        entries.forEach((entry) => {
          entry.style.translate = "";
          entry.style.width = "";
        });
        api.current = null;
        gsap.killTweensOf(entries);
        layer?.dispose();
        ro.disconnect();
        view.disconnect();
        box.removeEventListener("wheel", onWheel);
        box.removeEventListener("touchstart", onTouchStart);
        box.removeEventListener("touchend", onTouchEnd);
        box.removeEventListener("click", onClick);
      };
    },
    // revertOnUpdate: a new setup always tears the last one down first (its listeners, tweens and WebGL layer).
    { scope: field, dependencies: [itemsKey, elastic, scrollLength], revertOnUpdate: true },
  );

  return (
    <div ref={field} className={`scatter-list ${className}`} data-count={items.length} data-mode={mode}>
      <canvas ref={canvas} aria-hidden="true" className="scatter-canvas" />
      {children}
      {toggle && (
        <div data-switch className="scatter-switch" role="group" aria-label="Entry layout">
          {(["scatter", "list"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={(event) => {
                event.preventDefault();
                api.current?.arrange(m);
              }}
            >
              {m}
            </button>
          ))}
        </div>
      )}
      <ul ref={list} className="scatter-entries">
        {items.map((it, i) => {
          const body = (
            <>
              {it.category && <span className="scatter-category">{it.category}</span>}
              <span className="scatter-title">{it.title}</span>
              {it.note && <span className="scatter-note">{it.note}</span>}
            </>
          );
          return (
            <li
              key={it.title + i}
              data-entry
              data-category={it.category}
              tabIndex={it.href ? undefined : 0}
            >
              {it.href ? (
                <a href={it.href}>
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ScatterList;
