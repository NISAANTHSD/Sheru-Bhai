import { useEffect, useState } from "react";

const CIRC = 226; // 2πr for r=36

/**
 * Counts 0→100 on top of the hero (no opaque screen, like the reference video).
 * At 100 (and once the photo is ready) it calls onDone so the dots erupt from the ring,
 * then keeps the ring visible a moment longer before fading it out.
 */
export default function Loader({ ready, onDone }) {
  const [n, setN] = useState(0);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (n >= 100) return;
    const id = setTimeout(() => setN((v) => Math.min(100, v + Math.ceil(Math.random() * 4))), 40);
    return () => clearTimeout(id);
  }, [n]);

  useEffect(() => {
    if (n < 100 || !ready) return;
    const start = setTimeout(onDone, 250); // brief beat at 100, then the eruption
    const fade = setTimeout(() => setFading(true), 1100); // ring lingers while dots pour out
    const remove = setTimeout(() => setGone(true), 2000);
    return () => { clearTimeout(start); clearTimeout(fade); clearTimeout(remove); };
  }, [n, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (gone) return null;
  return (
    <div className={`loader${fading ? " done" : ""}`} aria-hidden={fading}>
      <div className="streak" />
      <div className="ring">
        <div className="spark" />
        <svg viewBox="0 0 76 76">
          <circle className="track" cx="38" cy="38" r="36" />
          <circle className="prog" cx="38" cy="38" r="36" style={{ strokeDashoffset: CIRC * (1 - n / 100) }} />
        </svg>
        <div className="num">{String(n).padStart(3, "0")}</div>
      </div>
    </div>
  );
}
