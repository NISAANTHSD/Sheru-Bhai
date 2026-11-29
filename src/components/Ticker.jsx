import { useEffect, useState } from "react";
import { CONFIG } from "../config.js";

const fmt = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Stock-exchange style tape across the top. Prices random-walk, mostly up (he's Sheru Bhai). */
export default function Ticker() {
  const [items, setItems] = useState(() => (CONFIG.ticker || []).map((t) => ({ ...t, dir: 1 })));

  useEffect(() => {
    if (!items.length) return;
    const id = setInterval(() => {
      setItems((list) =>
        list.map((t) => {
          const step = (Math.random() < 0.75 ? 1 : -1) * Math.random() * 0.6; // % move
          const price = Math.max(0.01, t.price * (1 + step / 100));
          return { ...t, price, change: t.change + step, dir: step >= 0 ? 1 : -1 };
        })
      );
    }, 1600);
    return () => clearInterval(id);
  }, [items.length]);

  if (!items.length) return null;
  const row = items.map((t) => (
    <span className="tk-item" key={t.sym}>
      <span className="tk-sym">{t.sym}</span>
      <span key={t.price} className={`tk-price ${t.dir > 0 ? "up" : "down"}`}>${fmt(t.price)}</span>
      <span className={`tk-chg ${t.change >= 0 ? "up" : "down"}`}>
        {t.change >= 0 ? "▲" : "▼"} {Math.abs(t.change).toFixed(2)}%
      </span>
    </span>
  ));

  return (
    <div className="ticker" role="marquee" aria-label="Sheru Bhai holdings, live prices">
      {/* the row is rendered twice so the loop is seamless */}
      <div className="tk-track">
        <div className="tk-row">{row}</div>
        <div className="tk-row" aria-hidden="true">{row}</div>
      </div>
    </div>
  );
}
