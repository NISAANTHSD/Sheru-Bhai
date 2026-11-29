import { useEffect, useRef } from "react";

/**
 * Full-size canvas overlay that rains spinning gold coins whenever `fire` changes
 * (any new number triggers a fresh burst). Sits on top of its positioned parent.
 */
export default function CoinShower({ fire, count = 90 }) {
  const ref = useRef(null);
  const coins = useRef([]);
  const raf = useRef(0);

  useEffect(() => {
    if (!fire) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = parent.clientWidth, H = parent.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (let i = 0; i < count; i++) {
      const r = 9 + Math.random() * 11;
      coins.current.push({
        x: W * (0.15 + Math.random() * 0.7),
        y: -r - Math.random() * H * 1.3, // staggered start so they pour in for a few seconds
        vx: (Math.random() - 0.5) * 2.2,
        vy: 0.5 + Math.random() * 1.5,
        r,
        spin: Math.random() * Math.PI * 2,
        vs: 0.08 + Math.random() * 0.18,
        rot: (Math.random() - 0.5) * 0.6,
        bounced: false,
      });
    }

    const drawCoin = (c) => {
      const w = Math.abs(Math.cos(c.spin)) * c.r; // spinning = squashed width
      const front = Math.cos(c.spin) > 0;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      // rim
      ctx.fillStyle = "#9a6411";
      ctx.beginPath();
      ctx.ellipse(1.5, 1.5, Math.max(w, 1.5), c.r, 0, 0, Math.PI * 2);
      ctx.fill();
      // face
      const g = ctx.createLinearGradient(-w, -c.r, w, c.r);
      g.addColorStop(0, "#fff1b8");
      g.addColorStop(0.45, front ? "#f2c14e" : "#d9a03a");
      g.addColorStop(1, "#a8701a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(w, 1), c.r, 0, 0, Math.PI * 2);
      ctx.fill();
      // "$" when facing us
      if (w > c.r * 0.45) {
        ctx.scale(w / c.r, 1);
        ctx.fillStyle = "rgba(120,72,8,0.85)";
        ctx.font = `700 ${c.r * 1.25}px Anton, Impact, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", 0, c.r * 0.06);
      }
      ctx.restore();
    };

    cancelAnimationFrame(raf.current);
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      const floor = H - 24;
      coins.current = coins.current.filter((c) => {
        c.vy = Math.min(c.vy + 0.16, 9); // gentle gravity with a terminal speed
        c.x += c.vx;
        c.y += c.vy;
        c.spin += c.vs;
        if (c.y + c.r > floor && !c.bounced) {
          c.y = floor - c.r;
          c.vy *= -0.35;
          c.vx *= 0.6;
          c.bounced = true;
        }
        drawCoin(c);
        return c.y - c.r < H;
      });
      if (coins.current.length) raf.current = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    raf.current = requestAnimationFrame(tick);
  }, [fire, count]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return <canvas ref={ref} className="coin-shower" aria-hidden="true" />;
}
