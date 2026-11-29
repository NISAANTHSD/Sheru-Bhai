import { useEffect, useState } from "react";
import Reveal from "./Reveal.jsx";

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** A net-worth figure that keeps climbing in real time. */
export default function NetWorth({ start, perSecond, label }) {
  const [value, setValue] = useState(start);

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (t) => {
      setValue(start + ((t - t0) / 1000) * perSecond);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, perSecond]);

  return (
    <Reveal className="networth">
      <span className="networth-label"><i className="live-dot" />{label}</span>
      <span className="networth-value">{fmt.format(value)}</span>
    </Reveal>
  );
}
