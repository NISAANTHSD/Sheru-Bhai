import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal.jsx";

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** A net-worth figure that keeps climbing in real time (only redrawn while on screen). */
export default function NetWorth({ start, perSecond, label }) {
  const [value, setValue] = useState(start);
  const ref = useRef(null);

  useEffect(() => {
    const t0 = performance.now(); // value is based on real elapsed time, so pausing loses nothing
    let raf = 0, visible = false;
    const tick = (t) => {
      setValue(start + ((t - t0) / 1000) * perSecond);
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) raf = requestAnimationFrame(tick);
      if (!visible) cancelAnimationFrame(raf);
    });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [start, perSecond]);

  return (
    <div ref={ref}>
      <Reveal className="networth">
        <span className="networth-label"><i className="live-dot" />{label}</span>
        <span className="networth-value">{fmt.format(value)}</span>
      </Reveal>
    </div>
  );
}
