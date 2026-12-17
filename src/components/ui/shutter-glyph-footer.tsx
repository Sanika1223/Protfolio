"use client"

import * as React from "react"

const MushroomMascot3D = React.lazy(() => import("./MushroomMascot3D"))

const footerGreetings = [
  "Hey! Did you get a chance to say hello? 👋",
  "Psst… have you contacted me yet?",
  "Got something to say? Let's talk! 💜",
  "Don't be shy, let's connect! 🍄",
]

/**
 * Shutter Glyph Footer — a dark closing section in monospace caps,
 * with the brand set across the full width in a hand-drawn, geometric display
 * alphabet. One letter is swapped for a "shutter": three black blades that
 * meet at a pivot, and the pivot turns to follow the pointer.
 *
 * Top row: a newsletter signup (underlined field, arrow submit, invalid,
 * sending and done states), social links, the copyright, legal links. Every
 * link scrambles through mono glyphs on hover before it settles.
 *
 * The wordmark is SVG drawn here: every letter is built from rectangles,
 * slanted strokes and elliptical bands, so it looks the same on any page and
 * no font is loaded. Hover a letter and it slices along its waist; click one
 * and it flips; click the shutter and its blades rotate a quarter turn.
 *
 * No dependencies and nothing fetched: React is the only import.
 */

// #region glyphs
// Pure: the alphabet, the shutter, layout and small helpers. Lifted out and run
// by the test.

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)

/** Cap height of every glyph, in SVG units. The wordmark's viewBox is this tall. */
export const CAP = 100
const S = 19 // stem
const B = 17 // bar

const f = (n: number): string => String(Math.round(n * 100) / 100)

/** Axis-aligned box. */
export const rect = (x: number, y: number, w: number, h: number): string =>
  "M" + f(x) + " " + f(y) + "H" + f(x + w) + "V" + f(y + h) + "H" + f(x) + "Z"

/** A slanted stroke `t` wide measured horizontally, from (x1, y1) at the top to (x2, y2) at the bottom. */
export const slant = (x1: number, y1: number, x2: number, y2: number, t: number): string =>
  "M" + f(x1) + " " + f(y1) + "H" + f(x1 + t) + "L" + f(x2 + t) + " " + f(y2) + "H" + f(x2) + "Z"

/** Closed polygon from [x, y, x, y, …]. */
export const poly = (pts: number[]): string => {
  let d = ""
  for (let i = 0; i + 1 < pts.length; i += 2) d += (i ? "L" : "M") + f(pts[i]) + " " + f(pts[i + 1])
  return d + "Z"
}

const at = (cx: number, cy: number, rx: number, ry: number, deg: number): string => {
  const a = (deg * Math.PI) / 180
  return f(cx + rx * Math.cos(a)) + " " + f(cy + ry * Math.sin(a))
}

/**
 * A band between an outer ellipse (rx, ry) and an inner one (rx - tx, ry - ty),
 * from angle a0 to a1 in degrees. Angles grow clockwise on screen (0 = right,
 * 90 = bottom); a1 < a0 runs the other way.
 */
export const band = (cx: number, cy: number, rx: number, ry: number, tx: number, ty: number, a0: number, a1: number): string => {
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  const cw = a1 > a0 ? 1 : 0
  const irx = rx - tx
  const iry = ry - ty
  return (
    "M" + at(cx, cy, rx, ry, a0) +
    "A" + f(rx) + " " + f(ry) + " 0 " + large + " " + cw + " " + at(cx, cy, rx, ry, a1) +
    "L" + at(cx, cy, irx, iry, a1) +
    "A" + f(irx) + " " + f(iry) + " 0 " + large + " " + (1 - cw) + " " + at(cx, cy, irx, iry, a0) +
    "Z"
  )
}

/** A full elliptical ring (needs fill-rule evenodd). */
export const ring = (cx: number, cy: number, rx: number, ry: number, tx: number, ty: number): string => {
  const e = (r1: number, r2: number) =>
    "M" + f(cx - r1) + " " + f(cy) +
    "A" + f(r1) + " " + f(r2) + " 0 1 1 " + f(cx + r1) + " " + f(cy) +
    "A" + f(r1) + " " + f(r2) + " 0 1 1 " + f(cx - r1) + " " + f(cy) + "Z"
  return e(rx, ry) + e(rx - tx, ry - ty)
}

/** A D-shaped bowl: flat on the left, half an ellipse on the right (needs evenodd). */
export const bowl = (x: number, y: number, w: number, h: number, t: number, tb: number): string => {
  const ry = h / 2
  const rx = Math.min(w - t, ry * 0.95)
  const sx = x + w - rx
  return (
    "M" + f(x) + " " + f(y) + "H" + f(sx) +
    "A" + f(rx) + " " + f(ry) + " 0 0 1 " + f(sx) + " " + f(y + h) + "H" + f(x) + "Z" +
    "M" + f(x + t) + " " + f(y + tb) + "H" + f(sx) +
    "A" + f(rx - t) + " " + f(ry - tb) + " 0 0 1 " + f(sx) + " " + f(y + h - tb) + "H" + f(x + t) + "Z"
  )
}

export type Glyph = { w: number; d: string[] }

const SPACE: Glyph = { w: 42, d: [] }

/** The display alphabet, A–Z. Each glyph is CAP tall; its shapes overlap into one letter. */
export const GLYPHS: Record<string, Glyph> = {
  A: { w: 96, d: [slant(37, 0, 0, 100, 23), slant(37, 0, 73, 100, 23), rect(18, 60, 60, 16)] },
  B: { w: 84, d: [rect(0, 0, S, 100), bowl(0, 0, 78, 52, S, B), bowl(0, 52 - B, 84, 100 - 52 + B, S, B)] },
  C: { w: 90, d: [band(45, 50, 45, 50, S + 2, B, -40, -320)] },
  D: { w: 90, d: [rect(0, 0, S + 1, 100), bowl(0, 0, 90, 100, S + 2, B)] },
  E: { w: 72, d: [rect(0, 0, S, 100), rect(0, 0, 72, B), rect(0, 41.5, 64, B), rect(0, 100 - B, 72, B)] },
  F: { w: 70, d: [rect(0, 0, S, 100), rect(0, 0, 70, B), rect(0, 43, 62, B)] },
  G: { w: 94, d: [band(47, 50, 47, 50, S + 2, B, -38, -360), rect(48, 46, 46, B)] },
  H: { w: 86, d: [rect(0, 0, S, 100), rect(86 - S, 0, S, 100), rect(0, 42, 86, B)] },
  I: { w: S + 2, d: [rect(0, 0, S + 2, 100)] },
  J: { w: 72, d: [rect(72 - S, 0, S, 64), band(36, 62, 36, 38, S, B, 0, 180)] },
  K: { w: 86, d: [rect(0, 0, S, 100), slant(62, 0, 10, 62, 24), slant(30, 42, 62, 100, 24)] },
  L: { w: 68, d: [rect(0, 0, S, 100), rect(0, 100 - B, 68, B)] },
  M: { w: 112, d: [rect(0, 0, S + 3, 100), slant(0, 0, 46, 100, 9), slant(68, 0, 40, 100, 22), rect(112 - S - 3, 0, S + 3, 100)] },
  N: { w: 88, d: [rect(0, 0, S, 100), rect(88 - S, 0, S, 100), slant(0, 0, 63, 100, 25)] },
  O: { w: 100, d: [ring(50, 50, 50, 50, S + 2, B)] },
  P: { w: 80, d: [rect(0, 0, S, 100), bowl(0, 0, 80, 60, S, B)] },
  Q: { w: 100, d: [ring(50, 50, 50, 50, S + 2, B), slant(50, 62, 78, 100, 22)] },
  R: { w: 84, d: [rect(0, 0, S, 100), bowl(0, 0, 82, 58, S, B), slant(34, 50, 62, 100, 22)] },
  // Two bands that meet on the spine: r = (CAP + B) / 4 makes it exactly B thick.
  S: { w: 80, d: [band(40, 29.25, 40, 29.25, S, B, -22, -273), band(40, 70.75, 40, 29.25, S, B, -93, 158)] },
  T: { w: 82, d: [rect(0, 0, 82, B), rect(41 - S / 2 - 1, 0, S + 2, 100)] },
  // Stems run 2 past the band so the joins never show a hairline.
  U: { w: 86, d: [rect(0, 0, S, 60), rect(86 - S, 0, S, 60), band(43, 58, 43, 42, S, B, 0, 180)] },
  V: { w: 94, d: [slant(0, 0, 36, 100, 22), slant(72, 0, 36, 100, 22)] },
  W: { w: 132, d: [slant(0, 0, 26, 100, 20), slant(56, 0, 26, 100, 20), slant(56, 0, 86, 100, 20), slant(112, 0, 86, 100, 20)] },
  X: { w: 92, d: [slant(0, 0, 68, 100, 24), slant(68, 0, 0, 100, 24)] },
  Y: { w: 92, d: [slant(0, 0, 35, 56, 22), slant(70, 0, 35, 56, 22), rect(35, 50, 22, 50)] },
  Z: { w: 80, d: [rect(0, 0, 80, B), rect(0, 100 - B, 80, B), slant(56, B - 1, 0, 100 - B + 1, 24)] },
}

/** Any character outside A–Z is a gap. */
export const glyphOf = (ch: string): Glyph => GLYPHS[ch.toUpperCase()] ?? SPACE

/** The shutter is a square, one cap tall. */
export const SHUTTER = 100
/** Blade width along the edges it touches. */
const K = 21
/** Where the pivot rests, in the shutter's own (unrotated) frame. */
export const REST = 77

/** Rotate (x, y) by `turns` quarter turns clockwise about the shutter's centre. */
export const turn = (x: number, y: number, turns: number): [number, number] => {
  const n = ((turns % 4) + 4) % 4
  let a = x
  let b = y
  for (let i = 0; i < n; i++) {
    const t = a
    a = SHUTTER - b
    b = t
  }
  return [a, b]
}

/** Where the pivot rests for a given rotation. */
export const restPivot = (turns: number): [number, number] => turn(REST, REST, turns)

/**
 * The shutter's three blades for a pivot at (px, py), rotated `turns` quarter
 * turns. Built in the unrotated frame — one thin wedge from the top-left
 * corner, two wide ones along the top and left edges — then turned.
 */
export const blades = (px: number, py: number, turns: number): number[][] => {
  const [qx, qy] = turn(clamp(px, 8, 92), clamp(py, 8, 92), -turns)
  const shapes = [
    [0, 0, K, 0, qx, qy, 0, K],
    [qx, 0, SHUTTER, 0, SHUTTER, K, qx, qy],
    [0, qy, qx, qy, K, SHUTTER, 0, SHUTTER],
  ]
  return shapes.map((s) => {
    const out: number[] = []
    for (let i = 0; i < s.length; i += 2) out.push(...turn(s[i], s[i + 1], turns))
    return out
  })
}

export type Placed = { ch: string; x: number; w: number; shutter: boolean }

/** Lay the word out left to right with a fixed gap. `shutterAt` swaps that letter for the shutter. */
export const layout = (word: string, shutterAt: number, gap: number = 12): { items: Placed[]; width: number } => {
  const items: Placed[] = []
  let x = 0
  Array.from(word).forEach((ch, i) => {
    const shutter = i === shutterAt && ch.trim() !== ""
    const w = shutter ? SHUTTER : glyphOf(ch).w
    items.push({ ch, x, w, shutter })
    x += w + gap
  })
  return { items, width: Math.max(1, x - (items.length ? gap : 0)) }
}

/** Frame-rate independent ease toward a target: `k` is the fraction closed per 1/60s. */
export const approach = (from: number, to: number, k: number, dt: number): number =>
  to + (from - to) * Math.pow(1 - clamp(k, 0, 1), clamp(dt, 0, 0.1) * 60)

const NOISE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>"

/**
 * One frame of the link scramble. Letters left of `progress` (0 → 1) are
 * settled; the rest show a noise glyph picked from `seed`. Spaces and
 * punctuation never scramble, so the line keeps its shape.
 */
export const scramble = (text: string, progress: number, seed: number): string => {
  const chars = Array.from(text)
  const settled = Math.floor(clamp(Number.isFinite(progress) ? progress : 1, 0, 1) * chars.length)
  return chars
    .map((ch, i) => {
      if (i < settled || !/[a-z0-9]/i.test(ch)) return ch
      const r = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1
      return NOISE[Math.floor(r * NOISE.length)]
    })
    .join("")
}

/** Loose email check: something@something.tld, no spaces. */
export const isEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim())

/** "#f9531f" / "#f53" → [249, 83, 31]. Anything unparseable is null. */
export const parseHex = (hex: string): [number, number, number] | null => {
  const m = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec((hex || "").trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1]
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Mix two hex colours, `t` of the way from a to b. Unparseable input returns `a` as given. */
export const mixHex = (a: string, b: string, t: number): string => {
  const x = parseHex(a)
  const y = parseHex(b)
  if (!x || !y) return a
  const k = clamp(Number.isFinite(t) ? t : 0, 0, 1)
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("")
}

// #endregion

export type FooterLink = { label: string; href?: string }

export type ShutterGlyphFooterProps = {
  brand?: string
  /** What the giant wordmark spells. Defaults to `brand`. Letters A–Z; anything else is a gap. */
  wordmark?: string
  /** Index of the letter the shutter replaces. `-1` for none. */
  shutterAt?: number
  company?: string
  since?: number
  year?: number
  signupLabel?: string
  placeholder?: string
  /**
   * Called with a valid address. Return or resolve `false`, or throw, to show
   * the error state.
   */
  onSubscribe?: (email: string) => void | boolean | Promise<void | boolean>
  socials?: FooterLink[]
  legal?: FooterLink[]
  onLinkClick?: (label: string, href?: string) => void
  background?: string
  ink?: string
  fontMono?: string
  /** `false` holds the shutter still and skips the reveal and scramble. */
  animate?: boolean
  className?: string
}

const MONO =
  '"JetBrains Mono", "IBM Plex Mono", "Space Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace'

// One scoped stylesheet. Every rule sits under .sgf; element resets go through
// :where(.sgf) so they never out-rank the component's own classes or yours.
const CSS =
  ".sgf{position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;color:var(--sgf-ink);background:radial-gradient(ellipse at 18% 100%,#76B8D025,transparent 48%),radial-gradient(ellipse at 94% 75%,#8589D831,transparent 39%),linear-gradient(115deg,var(--sgf-bg) 12%,#25264F 56%,#452264 100%);font-family:var(--sgf-mono);font-size:clamp(11px,1.12cqw,13.5px);line-height:1.18;letter-spacing:.015em;text-transform:uppercase;-webkit-font-smoothing:antialiased}" +
  ".sgf ::selection{background:var(--sgf-ink);color:var(--sgf-bg)}" +
  ":where(.sgf) a{color:inherit;text-decoration:none}" +
  ":where(.sgf) button{font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:0;padding:0;margin:0;cursor:var(--portfolio-hand-cursor, pointer)}" +
  ":where(.sgf) ul{list-style:none;margin:0;padding:0}" +
  ":where(.sgf) p{margin:0}" +
  ".sgf svg{max-width:none}" +
  ".sgf .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
  ".sgf-top{box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:clamp(12px,2.4cqw,32px);row-gap:10px;padding:clamp(12px,1.5cqw,20px) clamp(16px,2.6cqw,40px) 0}" +
  ".sgf-fade{transition:opacity .8s ease var(--sgf-d,0ms),translate .8s cubic-bezier(.2,.7,.1,1) var(--sgf-d,0ms)}" +
  ".sgf[data-in='false'] .sgf-fade{opacity:0;translate:0 10px}" +
  // Signup.
  ".sgf-form{max-width:266px}" +
  ".sgf-lede{max-width:232px}" +
  ".sgf-field{position:relative;display:flex;align-items:center;margin-top:clamp(18px,2.2cqw,26px);padding:4px 0 5px;border-bottom:1px solid var(--sgf-ink)}" +
  ".sgf-field::after{content:'';position:absolute;left:0;right:0;bottom:-2px;height:2px;background:var(--sgf-ink);transform:scaleX(0);transform-origin:0 50%;transition:transform .5s cubic-bezier(.2,.8,.2,1)}" +
  ".sgf-field:focus-within::after{transform:scaleX(1)}" +
  ".sgf-field[data-state='error']{animation:sgf-shake .42s cubic-bezier(.36,.07,.19,.97)}" +
  "@keyframes sgf-shake{20%,60%{translate:-5px 0}40%,80%{translate:5px 0}}" +
  ".sgf-input{flex:1;min-width:0;font:inherit;letter-spacing:inherit;text-transform:uppercase;color:inherit;background:transparent;border:0;outline:none;padding:0;margin:0;border-radius:0;-webkit-appearance:none;appearance:none}" +
  ".sgf-input::placeholder{color:var(--sgf-ink);opacity:1;transition:opacity .25s}" +
  ".sgf-input:focus::placeholder{opacity:.4}" +
  ".sgf-go{flex:none;display:grid;place-items:center;width:26px;height:20px;margin-right:-6px}" +
  ".sgf-go svg{width:11px;height:11px;transition:translate .35s cubic-bezier(.2,.8,.2,1)}" +
  ".sgf-go:hover svg,.sgf-go:focus-visible svg{translate:4px 0}" +
  ".sgf-go:focus-visible{outline:1px dashed var(--sgf-ink);outline-offset:1px}" +
  ".sgf-spin{display:inline-block;width:1ch;text-align:center}" +
  ".sgf-done{display:flex;align-items:center;gap:10px}" +
  ".sgf-done svg{width:12px;height:12px;flex:none}" +
  ".sgf-done button{margin-left:auto;opacity:.55;transition:opacity .2s}" +
  ".sgf-done button:hover,.sgf-done button:focus-visible{opacity:1;outline:none;text-decoration:underline;text-underline-offset:3px}" +
  ".sgf-msg{min-height:1.2em;margin-top:8px;font-size:.86em;opacity:.85}" +
  // Links: a mono label, an arrow that walks right, an underline that wipes in.
  ".sgf-list{display:flex;flex-direction:column;gap:clamp(5px,.6cqw,7px)}" +
  ".sgf-link{position:relative;display:inline-flex;align-items:center;gap:.65em;white-space:nowrap;padding:1px 0}" +
  ".sgf-link::after{content:'';position:absolute;left:0;right:1.6em;bottom:-2px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:100% 50%;transition:transform .4s cubic-bezier(.2,.8,.2,1)}" +
  ".sgf-link:hover::after,.sgf-link:focus-visible::after{transform:scaleX(1);transform-origin:0 50%}" +
  ".sgf-link svg{width:.8em;height:.8em;flex:none;transition:translate .35s cubic-bezier(.2,.8,.2,1)}" +
  ".sgf-link:hover svg,.sgf-link:focus-visible svg{translate:5px 0}" +
  ".sgf-link:focus-visible{outline:none}" +
  ".sgf-copy{white-space:pre-line}" +
  // The wordmark.
  ".sgf-mark{box-sizing:border-box;padding:clamp(8px,1.15cqw,16px) clamp(16px,2.6cqw,40px) clamp(14px,2.1cqw,28px)}" +
  ".sgf-svg{display:block;width:100%;height:auto;overflow:hidden;fill:var(--sgf-ink)}" +
  ".sgf-rise{transition:transform 1.15s cubic-bezier(.16,.84,.2,1) var(--sgf-d,0ms)}" +
  ".sgf[data-in='false'] .sgf-rise{transform:translateY(112px)}" +
  ".sgf-g{cursor:var(--portfolio-hand-cursor, pointer)}" +
  ".sgf-flip{transform-box:fill-box;transform-origin:50% 50%}" +
  ".sgf-flip.is-flip{animation:sgf-flip .7s cubic-bezier(.2,.8,.2,1)}" +
  "@keyframes sgf-flip{0%{transform:scaleY(1)}45%{transform:scaleY(-1)}100%{transform:scaleY(1)}}" +
  ".sgf-half{transition:transform .45s cubic-bezier(.2,.9,.25,1.15)}" +
  ".sgf-g:hover .sgf-up{transform:translate(5px,-1.5px)}" +
  ".sgf-g:hover .sgf-dn{transform:translate(-5px,1.5px)}" +
  ".sgf-sh polygon{transition:none}" +
  "@media (prefers-reduced-motion: reduce){.sgf .sgf-rise,.sgf .sgf-fade,.sgf .sgf-half,.sgf .sgf-link svg,.sgf .sgf-link::after,.sgf .sgf-field::after,.sgf .sgf-go svg{transition:none!important}.sgf .sgf-field,.sgf .sgf-flip{animation:none!important}.sgf[data-in='false'] .sgf-rise{transform:none}.sgf[data-in='false'] .sgf-fade{opacity:1;translate:none}}"

const Arrow = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M1 6h9.2M6.4 2.2 10.2 6l-3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="square" />
  </svg>
)

const external = (href?: string) => (href && /^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})

/** A mono link whose label scrambles through noise glyphs on hover, then settles. */
function ScrambleLink({
  link,
  still,
  onFollow,
  style,
}: {
  link: FooterLink
  still: boolean
  onFollow: (e: React.MouseEvent<HTMLAnchorElement>, l: FooterLink) => void
  style?: React.CSSProperties
}) {
  const textRef = React.useRef<HTMLSpanElement>(null)
  const raf = React.useRef(0)
  const text = link.label

  const run = () => {
    const el = textRef.current
    if (still || !el) return
    cancelAnimationFrame(raf.current)
    const t0 = performance.now()
    const seed = Math.random() * 100
    let n = 0
    const step = (now: number) => {
      const p = (now - t0) / 420
      if (p >= 1) {
        el.textContent = text
        return
      }
      // A new noise glyph every other frame reads as typing, not static.
      if (n++ % 2 === 0) el.textContent = scramble(text, p, seed + Math.floor(n / 2))
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return link.href ? (
    <a className="sgf-link sgf-fade" href={link.href} {...external(link.href)} style={style}
      onPointerEnter={run} onFocus={run} onClick={(event) => onFollow(event, link)} aria-label={text}>
      <span ref={textRef} aria-hidden="true">{text}</span><Arrow />
    </a>
  ) : <span className="sgf-fade" style={style}>{text}</span>
}

function FooterShutter({ x, still }: { x: number; still: boolean }) {
  const surface = React.useRef<SVGGElement>(null)
  const rotor = React.useRef<SVGGElement>(null)
  const polygons = React.useRef<Array<SVGPolygonElement | null>>([])
  const frame = React.useRef(0)
  const motion = React.useRef({ x: REST, y: REST, angle: 0, targetAngle: 0, point: null as [number, number] | null, last: 0 })

  React.useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function draw(now: number) {
    frame.current = 0
    const state = motion.current
    const dt = state.last ? (now - state.last) / 1000 : 1 / 60
    state.last = now
    state.angle = still ? state.targetAngle : approach(state.angle, state.targetAngle, .16, dt)
    const radians = -state.angle * Math.PI / 180
    const [px, py] = state.point ?? [50, 50]
    const dx = px - 50
    const dy = py - 50
    const targetX = state.point ? clamp(50 + dx * Math.cos(radians) - dy * Math.sin(radians), 12, 88) : REST
    const targetY = state.point ? clamp(50 + dx * Math.sin(radians) + dy * Math.cos(radians), 12, 88) : REST
    state.x = still ? targetX : approach(state.x, targetX, .23, dt)
    state.y = still ? targetY : approach(state.y, targetY, .23, dt)
    rotor.current?.setAttribute('transform', `rotate(${state.angle} 50 50)`)
    blades(state.x, state.y, 0).forEach((points, i) => polygons.current[i]?.setAttribute('points', points.join(' ')))
    if (Math.abs(state.x - targetX) + Math.abs(state.y - targetY) + Math.abs(state.angle - state.targetAngle) > .1) schedule()
    else state.last = 0
  }

  function schedule() {
    if (!frame.current) frame.current = requestAnimationFrame(draw)
  }

  function rotateShutter() {
    motion.current.targetAngle += 90
    schedule()
  }

  return <g ref={surface} className="sgf-sh sgf-g" transform={`translate(${x} 0)`}
    role="button" tabIndex={0} aria-label="Rotate the shutter"
    onPointerMove={(event) => {
      if (still || event.pointerType === 'touch') return
      const transform = surface.current?.getScreenCTM()
      if (!transform) return
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse())
      motion.current.point = [point.x, point.y]
      schedule()
    }}
    onPointerLeave={() => { motion.current.point = null; schedule() }}
    onClick={rotateShutter}
    onKeyDown={(event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); rotateShutter() }
    }}>
    <rect x={0} y={0} width={100} height={100} rx={3} fill="var(--sgf-line)" fillOpacity=".25" />
    <g ref={rotor}>
      {blades(REST, REST, 0).map((points, i) => <polygon key={i}
        ref={(node) => { polygons.current[i] = node }}
        points={points.join(' ')} fill={i === 1 ? 'var(--sgf-hover)' : 'var(--sgf-accent)'} />)}
    </g>
  </g>
}

function FooterGlyph({ item, index, still }: { item: Placed; index: number; still: boolean }) {
  const id = React.useId()
  const [flipping, setFlipping] = React.useState(false)
  const glyph = glyphOf(item.ch)
  function flip() { if (!still) setFlipping(true) }
  return <g transform={`translate(${item.x} 0)`} className="sgf-g"
    role="button" tabIndex={still ? undefined : 0} aria-label={`Flip letter ${item.ch}`}
    onClick={flip} onKeyDown={(event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); flip() }
    }}>
    <defs>
      <clipPath id={`${id}-top`}><rect x={-8} y={0} width={item.w + 16} height={CAP / 2} /></clipPath>
      <clipPath id={`${id}-bottom`}><rect x={-8} y={CAP / 2} width={item.w + 16} height={CAP / 2} /></clipPath>
    </defs>
    <g className="sgf-rise" style={{ '--sgf-d': `${index * 55}ms` } as React.CSSProperties}>
      <g className={`sgf-flip${flipping ? ' is-flip' : ''}`} onAnimationEnd={() => setFlipping(false)}>
        <g className="sgf-half sgf-up" clipPath={`url(#${id}-top)`}>
          {glyph.d.map((path, i) => <path key={i} d={path} fillRule="evenodd" />)}
        </g>
        <g className="sgf-half sgf-dn" clipPath={`url(#${id}-bottom)`}>
          {glyph.d.map((path, i) => <path key={i} d={path} fillRule="evenodd" />)}
        </g>
      </g>
    </g>
    <rect width={item.w} height={CAP} fill="transparent" />
  </g>
}

function FooterMushroom() {
  const id = React.useId()
  const paint = (part: string) => `url(#${id}-${part})`

  return <svg className="sgf-mushroom" viewBox="0 0 160 148" aria-hidden="true">
    <defs>
      <radialGradient id={`${id}-cap`} cx="29%" cy="17%" r="87%">
        <stop stopColor="#BCE8F0" />
        <stop offset=".33" stopColor="#76B8D0" />
        <stop offset=".68" stopColor="#8589D8" />
        <stop offset="1" stopColor="#452264" />
      </radialGradient>
      <linearGradient id={`${id}-face`} x2="85%" y2="100%">
        <stop stopColor="#FFFAF4" />
        <stop offset=".56" stopColor="#F5EBDD" />
        <stop offset="1" stopColor="#C9A8CE" />
      </linearGradient>
      <radialGradient id={`${id}-halo`}>
        <stop stopColor="#8589D8" stopOpacity=".46" />
        <stop offset="1" stopColor="#76B8D0" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="80" cy="75" rx="79" ry="67" fill={paint("halo")} />
    <ellipse className="sgf-mushroom-shadow" cx="80" cy="134" rx="43" ry="6" fill="#17172F" />
    <g className="sgf-mushroom-bounce">
      <g className="sgf-mushroom-wiggle">
        <ellipse cx="64" cy="123" rx="14" ry="8" fill={paint("face")} />
        <ellipse cx="96" cy="123" rx="14" ry="8" fill={paint("face")} />
        <path d="M54 75C46 85 45 105 50 115C57 130 103 130 110 115C115 105 114 85 106 75Z" fill={paint("face")} />
        <path d="M24 77C35 64 125 64 136 77C131 91 29 91 24 77Z" fill="#6B457F" />
        <path d="M21 74C22 53 45 23 70 18C101 11 128 36 138 62C147 85 130 82 114 79C89 74 70 75 46 79C31 82 20 83 21 74Z" fill={paint("cap")} />
        <path d="M32 62C40 44 54 31 69 27" fill="none" stroke="#F5EBDD" strokeWidth="4" strokeLinecap="round" opacity=".32" />
        <g fill="#F5EBDD">
          <ellipse cx="56" cy="47" rx="11" ry="7" transform="rotate(-31 56 47)" />
          <ellipse cx="84" cy="33" rx="9" ry="6" transform="rotate(14 84 33)" />
          <ellipse cx="111" cy="53" rx="12" ry="7" transform="rotate(35 111 53)" />
          <ellipse cx="81" cy="61" rx="7" ry="5" />
        </g>
        <g className="sgf-mushroom-eyes" fill="#17172F">
          <ellipse cx="66" cy="99" rx="6.5" ry="8.5" />
          <ellipse cx="94" cy="99" rx="6.5" ry="8.5" />
          <circle cx="64" cy="96" r="2.2" fill="#F5EBDD" />
          <circle cx="92" cy="96" r="2.2" fill="#F5EBDD" />
        </g>
        <g fill="#EF91B7" opacity=".84">
          <circle cx="57" cy="109" r="5" />
          <circle cx="103" cy="109" r="5" />
        </g>
        <path d="M75 108q5 6 10 0" fill="none" stroke="#452264" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  </svg>
}

function Newsletter({ label, placeholder, subscribe }: {
  label: string; placeholder: string; subscribe?: ShutterGlyphFooterProps['onSubscribe'];
}) {
  const [status, setStatus] = React.useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const busy = React.useRef(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!subscribe || busy.current) return
    const address = String(new FormData(event.currentTarget).get('email') ?? '').trim()
    if (!isEmail(address)) { setStatus('error'); return }
    busy.current = true
    setStatus('sending')
    try {
      setStatus(await subscribe(address) === false ? 'error' : 'done')
    } catch {
      setStatus('error')
    } finally {
      busy.current = false
    }
  }

  return <form className="sgf-form sgf-fade" onSubmit={onSubmit}>
    <p>{label}</p>
    <div className="sgf-field" data-state={status}>
      <input className="sgf-input" type="email" name="email" autoComplete="email" required
        placeholder={placeholder} aria-label="Newsletter email address" disabled={status === 'sending' || status === 'done'} />
      <button className="sgf-go" type="submit" aria-label="Subscribe" disabled={status === 'sending' || status === 'done'}><Arrow /></button>
    </div>
    <p className="sgf-msg" role="status">
      {status === 'sending' ? 'Subscribing…' : status === 'done' ? 'You’re subscribed.' : status === 'error' ? 'Couldn’t subscribe. Check your email and try again.' : ''}
    </p>
  </form>
}

export default function ShutterGlyphFooter({
  brand = 'SANIKA', wordmark = brand, company = brand, year = 2026,
  signupLabel = 'Newsletter', placeholder = 'Email address', onSubscribe,
  socials = [], legal = [], onLinkClick,
  background = '#17172F', ink = '#F5EBDD', fontMono = MONO, animate = true, className = '',
}: ShutterGlyphFooterProps) {
  const footer = React.useRef<HTMLElement>(null)
  const [revealed, setRevealed] = React.useState(false)
  const [reduced, setReduced] = React.useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const still = reduced || !animate
  const mark = layout(wordmark.toUpperCase(), -1)
  const shutterX = mark.width + 22

  React.useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setRevealed(true)
      observer.disconnect()
    }, { threshold: .12 })
    if (footer.current) observer.observe(footer.current)
    return () => { observer.disconnect(); query.removeEventListener('change', update) }
  }, [])

  function follow(_event: React.MouseEvent<HTMLAnchorElement>, link: FooterLink) {
    onLinkClick?.(link.label, link.href)
  }

  return <footer ref={footer} className={`sgf ${className}`.trim()} id="footer" aria-label={`${brand} footer`}
    data-in={still || revealed} data-still={still}
    style={{ '--sgf-bg': background, '--sgf-ink': ink, '--sgf-mono': fontMono,
      '--sgf-accent': '#8589D8', '--sgf-hover': '#76B8D0', '--sgf-line': '#8589D857' } as React.CSSProperties}>
    <style>{CSS + EXTRA_CSS}</style>
    <div className="sgf-top">
      <div className="sgf-mascot sgf-fade">
        <React.Suspense fallback={<FooterMushroom />}>
          <MushroomMascot3D talking messages={footerGreetings} contactHref="#contact" fallback={<FooterMushroom />} />
        </React.Suspense>
        {onSubscribe && <Newsletter label={signupLabel} placeholder={placeholder} subscribe={onSubscribe} />}
      </div>
      <ul className="sgf-list" aria-label="Social links">
        {socials.map((link) => <li key={link.label}><ScrambleLink link={link} still={still} onFollow={follow} /></li>)}
      </ul>
      <div className="sgf-meta">
        <p className="sgf-copy sgf-muted sgf-fade">© {year} {company}. ALL RIGHTS RESERVED.</p>
        <ul className="sgf-list" aria-label="Footer links">
          {legal.map((link) => <li key={link.label}><ScrambleLink link={link} still={still} onFollow={follow} /></li>)}
          <li><ScrambleLink link={{ label: 'Back to top', href: '#home' }} still={still} onFollow={follow} /></li>
        </ul>
      </div>
    </div>
    <div className="sgf-mark">
      <svg className="sgf-svg" viewBox={`-7 -8 ${shutterX + 114} 116`} aria-label={wordmark}>
        <title>{wordmark}</title>
        {mark.items.map((item, index) => <FooterGlyph key={index} item={item} index={index} still={still} />)}
        <FooterShutter x={shutterX} still={still} />
      </svg>
    </div>
  </footer>
}

const EXTRA_CSS = `
.sgf-top { align-items: center; }
.sgf-meta { display: flex; align-items: center; gap: clamp(12px, 2.4cqw, 32px); }
.sgf-meta .sgf-copy { line-height: 1.4; }
.sgf-mascot { min-width: 0; --sgf-mascot-size: clamp(76px, 8.8cqw, 100px); }
.sgf-mascot:has(.mushroom-bubble) { position: relative; z-index: 2; }
.sgf .sgf-mascot .mushroom-dialogue {
  left: calc(var(--sgf-mascot-size) + 8px);
  top: 50%;
  width: min(205px, calc(100cqw - var(--sgf-mascot-size) - 40px));
  transform: translateY(-50%);
}
.sgf .sgf-mascot .mushroom-bubble {
  background: #25264F;
  color: var(--sgf-ink);
  border-color: var(--sgf-line);
  text-transform: none;
  letter-spacing: normal;
  transform-origin: left center;
}
.sgf .sgf-mascot .mushroom-bubble::before {
  top: 23px;
  bottom: auto;
  left: -6px;
  transform: rotate(45deg);
  background: #25264F;
  border-color: var(--sgf-line);
}
.sgf .sgf-mascot .mushroom-bubble button { color: var(--sgf-ink); }
.sgf .sgf-mascot .mushroom-bubble button:hover { background: var(--sgf-line); }
.sgf .sgf-mascot .mushroom-contact {
  display: inline-block;
  color: var(--sgf-hover);
  margin-top: 6px;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.sgf .sgf-mascot .mushroom-stage {
  width: min(100%, var(--sgf-mascot-size));
  height: auto;
  aspect-ratio: 1;
  margin: 0;
}
.sgf-mascot .mushroom-stage::before { filter: blur(12px); opacity: .62; }
.sgf-mushroom { display: block; width: min(100%, var(--sgf-mascot-size)); height: auto; }
.sgf-mushroom-bounce, .sgf-mushroom-wiggle { transform-origin: 80px 130px; }
.sgf-mushroom-bounce { animation: sgf-hop 3s infinite; }
.sgf-mushroom-eyes { transform-origin: 80px 99px; animation: sgf-blink 7s infinite; }
.sgf-mushroom-shadow { opacity: .4; transform-origin: 80px 134px; animation: sgf-shadow 3s infinite; }
@media (hover: hover) {
  .sgf-mushroom:hover .sgf-mushroom-wiggle { animation: sgf-wiggle .65s ease-in-out; }
}
@keyframes sgf-hop {
  0%, 100% { transform: translateY(0) scale(1.04, .96); animation-timing-function: ease-out; }
  44% { transform: translateY(-12px) scale(.985, 1.015); animation-timing-function: ease-in; }
  84% { transform: translateY(0) scale(1.06, .94); animation-timing-function: ease-out; }
  94% { transform: translateY(-1px) scale(1, 1); }
}
@keyframes sgf-shadow { 0%, 84%, 100% { transform: scaleX(1); opacity: .5; } 44% { transform: scaleX(.78); opacity: .28; } }
@keyframes sgf-blink { 0%, 34%, 38%, 78%, 82%, 100% { transform: scaleY(1); } 36%, 80% { transform: scaleY(.12); } }
@keyframes sgf-wiggle { 0%, 100% { transform: rotate(0); } 30% { transform: rotate(-7deg); } 68% { transform: rotate(5deg); } }
.sgf[data-still='true'] .sgf-mushroom * { animation: none; }
@media (prefers-reduced-motion: reduce) {
  .sgf .sgf-mushroom * { animation: none; }
}
.sgf-muted { color: var(--sgf-ink); color: color-mix(in srgb, var(--sgf-ink) 76%, var(--sgf-bg)); }
.sgf .sgf-mark { margin-top: clamp(8px, 1.25cqw, 18px); border-top: 1px solid var(--sgf-line); }
.sgf-link:is(:hover, :focus-visible), .sgf-link svg { color: var(--sgf-hover); }
.sgf-link:is(:hover, :focus-visible) svg { color: #EF91B7; }
.sgf .sgf-field { border-color: var(--sgf-line); }
.sgf .sgf-field::after { background: var(--sgf-accent); }
.sgf-g:focus-visible { outline: 1px solid var(--sgf-hover); outline-offset: 2px; }
.sgf[data-still='true'] .sgf-half { transform: none; }
@container (max-width: 540px) {
  .sgf-top { grid-template-columns: auto minmax(0, 1fr); }
  .sgf-meta { grid-column: 1 / -1; justify-content: space-between; }
}
`
