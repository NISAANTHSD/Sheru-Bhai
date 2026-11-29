import { useRef } from "react";
import { CONFIG } from "../config.js";
import Reveal from "./Reveal.jsx";

const MAX_TILT = 14; // degrees

// Simple gold icons; all share the gradient defined once in the section.
const ICONS = {
  cup: (
    <path d="M18 8h28v10c0 9-6 16-14 16s-14-7-14-16V8Zm-8 4h8v6c0 4-2 6-5 6s-3-2-3-5v-7Zm44 0h-8v6c0 4 2 6 5 6s3-2 3-5v-7ZM28 34h8v8h6v6H22v-6h6v-8Zm-8 18h24v5H20v-5Z" />
  ),
  medal: (
    <>
      <path d="M20 4h10l6 14h-10L20 4Zm24 0H34l-6 14h10L44 4Z" opacity=".75" />
      <circle cx="32" cy="38" r="18" />
      <path d="M32 27l3.4 7 7.6 1-5.5 5.3 1.3 7.6L32 44.3 25.2 48l1.3-7.6L21 35l7.6-1L32 27Z" fill="#7a4d0c" />
    </>
  ),
  crown: (
    <path d="M8 22l12 10 12-18 12 18 12-10-5 26H13L8 22Zm5 30h38v6H13v-6Z" />
  ),
  star: (
    <path d="M32 4l7.6 16.4L58 22.6 44.6 35l3.6 18.2L32 44.2 15.8 53.2 19.4 35 6 22.6l18.4-2.2L32 4Z" />
  ),
};

function TiltCard({ t }) {
  const ref = useRef(null);
  const raf = useRef(0);

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0..1
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--ry", `${(px - 0.5) * 2 * MAX_TILT}deg`);
      el.style.setProperty("--rx", `${(0.5 - py) * 2 * MAX_TILT}deg`);
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
      el.classList.add("is-tilting");
    });
  };
  // Phones have no hover: a tap gives the card a quick 3D wobble instead.
  const onDown = (e) => {
    if (e.pointerType === "mouse") return;
    const el = ref.current;
    el.classList.remove("is-tapped");
    void el.offsetWidth; // restart the animation on repeated taps
    el.classList.add("is-tapped");
  };
  const onLeave = () => {
    cancelAnimationFrame(raf.current);
    const el = ref.current;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.classList.remove("is-tilting");
  };

  return (
    <div className="trophy" ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} onPointerDown={onDown}>
      <div className="trophy-inner">
        <svg className="trophy-icon" viewBox="0 0 64 64" aria-hidden="true" fill="url(#trophy-gold)">
          {ICONS[t.icon] || ICONS.cup}
        </svg>
        <span className="trophy-year">{t.year}</span>
        <h3 className="trophy-title">{t.title}</h3>
        <p className="trophy-text">{t.text}</p>
      </div>
      <span className="trophy-glare" aria-hidden="true" />
    </div>
  );
}

export default function Trophies() {
  if (!CONFIG.trophies?.length) return null;
  return (
    <section className="block trophies" id="trophies">
      {/* shared gold gradient for every icon */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="trophy-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff1b8" />
            <stop offset=".5" stopColor="#e0a93a" />
            <stop offset="1" stopColor="#8a5a12" />
          </linearGradient>
        </defs>
      </svg>
      <Reveal className="eyebrow">{CONFIG.trophiesLabel}</Reveal>
      <Reveal as="h2" className="trophies-title">{CONFIG.trophiesTitle}</Reveal>
      <div className="trophy-grid">
        {CONFIG.trophies.map((t) => (
          <Reveal key={t.title + t.year}>
            <TiltCard t={t} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
