import { useEffect, useRef } from "react";
import { buildParticles, fallbackPortrait } from "../lib/particles.js";
import { CONFIG } from "../config.js";

// How far the face turns toward the cursor (radians).
const MAX_YAW = 0.45; // left / right
const MAX_PITCH = 0.25; // up / down
const PERSPECTIVE = 900;
// Paw wave: one wave every WAVE_EVERY seconds, lasting WAVE_FOR seconds.
const WAVE_EVERY = 5.5, WAVE_FOR = 1.8, WAVE_ANGLE = 0.32;
// Sunglasses glint: one sweep every GLINT_EVERY seconds, lasting GLINT_FOR seconds.
const GLINT_EVERY = 4.2, GLINT_FOR = 0.75;
// Sunglasses peek: hovering the face slides the shades down for PEEK_HOLD seconds.
const PEEK_HOLD = 1.4, PEEK_COOLDOWN = 3.2;
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Renders `photo` as a field of glowing dots. The dots sit on a rough 3D head/body
 * shape, so the face turns to look toward the cursor; dots near the cursor also scatter.
 * When `revealed` is true, a scan line wipes down and shows the real photo.
 */
export default function ParticlePortrait({ photo, revealed, started }) {
  const canvasRef = useRef(null);
  const state = useRef({ revealed, started });
  state.current.revealed = revealed;
  state.current.started = started;

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    let src = photo || fallbackPortrait();
    const minB = () => (src === photo ? CONFIG.minBrightness ?? 0 : 0);
    let W = 0, H = 0, particles = [], rect = { x: 0, y: 0, w: 0, h: 0 }, revealSrc = src;
    let pivot = { x: 0, y: 0 };
    let head = { cx: 0, cy: 0, rx: 1, ry: 1, D: 0 };
    let wrist = { x: 0, y: 0 };
    let reveal = state.current.revealed ? 1 : 0;
    let intro = 0, raf = 0;
    let introStart = -1; // time (s) the eruption began
    let origin = { x: 0, y: 0 }; // where the dots erupt from (the loader ring, screen centre)
    let yaw = 0, pitch = 0; // current (smoothed) head angles
    let peek = 0, peekUntil = 0, peekReadyAt = 0; // sunglasses peek state
    const mouse = { x: -9999, y: -9999, active: false };
    let running = false, visible = true; // the loop pauses while the hero is scrolled out of view

    // Only the head turns: dots inside the head ellipse get depth and full rotation,
    // fading to zero through the neck so the body stays still.
    const assignDepth = () => {
      const h = CONFIG.head || { x: 0.5, y: 0.3, rx: 0.4, ry: 0.27 };
      const cx = rect.x + rect.w * h.x;
      const cy = rect.y + rect.h * h.y;
      const rx = rect.w * h.rx, ry = rect.h * h.ry;
      pivot = { x: cx, y: cy + ry * 0.6 }; // turn around the neck, like a real head
      const D = rx * 0.9;
      head = { cx, cy, rx, ry, D };
      const pw = CONFIG.paw;
      if (pw) wrist = { x: rect.x + rect.w * pw.wristX, y: rect.y + rect.h * pw.wristY };
      for (const p of particles) {
        const nx = (p.hx - cx) / rx, ny = (p.hy - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        const inside = 1 - d * d;
        p.z = inside > 0 ? Math.sqrt(inside) * D + p.l * D * 0.08 : 0;
        // weight: 1 inside the head, smooth fade to 0 between d = 0.85 and 1.25
        const t = Math.min(1, Math.max(0, (1.25 - d) / 0.4));
        p.w = t * t * (3 - 2 * t);
        // paw weight: 1 on the paw, fading out just past the wrist so the sleeve stays put
        p.pw = 0;
        if (pw) {
          const ax = (p.hx - (rect.x + rect.w * pw.x)) / (rect.w * pw.rx);
          const ay = (p.hy - (rect.y + rect.h * pw.y)) / (rect.h * pw.ry);
          const pd = Math.sqrt(ax * ax + ay * ay);
          const u = Math.min(1, Math.max(0, (1.2 - pd) / 0.3));
          p.pw = u * u * (3 - 2 * u);
        }
      }
    };

    // Head transform for an arbitrary point (used for the sunglasses glint).
    const headPoint = (x, y, cosY, sinY, cosP, sinP) => {
      const nx = (x - head.cx) / head.rx, ny = (y - head.cy) / head.ry;
      const inside = 1 - nx * nx - ny * ny;
      const z = inside > 0 ? Math.sqrt(inside) * head.D : 0;
      const dx = x - pivot.x, dy = y - pivot.y;
      const x1 = dx * cosY + z * sinY, z1 = -dx * sinY + z * cosY;
      const y2 = dy * cosP + z1 * sinP, z2 = -dy * sinP + z1 * cosP;
      const f = PERSPECTIVE / (PERSPECTIVE - z2 * 0.6);
      return { x: pivot.x + x1 * f, y: pivot.y + y2 * f, f };
    };

    // A diagonal streak of light across each lens, plus a tiny star at the end.
    const drawGlint = (g, cosY, sinY, cosP, sinP, flat) => {
      const lenses = CONFIG.lenses || [];
      if (!lenses.length) return;
      const pts = lenses.map((l) => {
        const x = rect.x + rect.w * l.x, y = rect.y + rect.h * l.y;
        const p = flat ? { x, y, f: 1 } : headPoint(x, y, cosY, sinY, cosP, sinP);
        const squash = flat ? 1 : 0.78 + 0.22 * cosY;
        return { ...p, rx: rect.w * l.rx * p.f * squash, ry: rect.h * l.ry * p.f };
      });
      const left = Math.min(...pts.map((p) => p.x - p.rx));
      const right = Math.max(...pts.map((p) => p.x + p.rx));
      const bandX = left + (right - left) * (g * 1.3 - 0.15);
      const bw = pts[0].rx * 0.7;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of pts) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(bandX, p.y);
        ctx.rotate(-0.55);
        const gr = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        gr.addColorStop(0, "rgba(255,255,255,0)");
        gr.addColorStop(0.5, "rgba(255,248,225,0.85)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(-bw / 2, -p.ry * 3, bw, p.ry * 6);
        ctx.restore();
      }
      // star twinkle on the top-right of the last lens as the streak passes
      const last = pts[pts.length - 1];
      const a = Math.sin(Math.PI * g);
      const sx = last.x + last.rx * 0.6, sy = last.y - last.ry * 0.55, L = last.rx * 0.55 * a;
      ctx.strokeStyle = `rgba(255,250,230,${0.9 * a})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - L, sy); ctx.lineTo(sx + L, sy);
      ctx.moveTo(sx, sy - L); ctx.lineTo(sx, sy + L);
      ctx.stroke();
      ctx.restore();
    };

    // Lens positions (screen space) following the head turn.
    const lensPoints = (cosY, sinY, cosP, sinP) =>
      (CONFIG.lenses || []).map((l) => {
        const x = rect.x + rect.w * l.x, y = rect.y + rect.h * l.y;
        const p = headPoint(x, y, cosY, sinY, cosP, sinP);
        const squash = 0.78 + 0.22 * cosY;
        return { x: p.x, y: p.y, rx: rect.w * l.rx * p.f * squash, ry: rect.h * l.ry * p.f };
      });

    // Smug glowing eyes that look toward the cursor, drawn where the lenses were.
    const drawEyes = (pts, a) => {
      for (const e of pts) {
        const w = e.rx * 1.0, h = e.ry * 1.0;
        ctx.save();
        ctx.globalAlpha = a;
        // dark socket so the eye reads clearly over the dots
        ctx.fillStyle = "rgba(10,10,14,0.9)";
        ctx.beginPath(); ctx.ellipse(e.x, e.y, e.rx * 1.05, e.ry * 1.05, 0, 0, Math.PI * 2); ctx.fill();
        // almond-shaped eye
        ctx.beginPath();
        ctx.moveTo(e.x - w, e.y);
        ctx.quadraticCurveTo(e.x, e.y - h * 1.5, e.x + w, e.y);
        ctx.quadraticCurveTo(e.x, e.y + h * 1.5, e.x - w, e.y);
        ctx.closePath();
        const sg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, w);
        sg.addColorStop(0, "#fff2d6"); sg.addColorStop(1, "#e08a46");
        ctx.fillStyle = sg; ctx.fill();
        ctx.clip();
        // iris + pupil, shifted toward the cursor
        let ox = 0, oy = 0;
        if (mouse.active) {
          const dx = mouse.x - e.x, dy = mouse.y - e.y, d = Math.hypot(dx, dy) || 1;
          const m = Math.min(w * 0.38, d * 0.08);
          ox = (dx / d) * m; oy = (dy / d) * Math.min(h * 0.3, m);
        }
        const ir = h * 0.75;
        const ig = ctx.createRadialGradient(e.x + ox, e.y + oy, ir * 0.15, e.x + ox, e.y + oy, ir);
        ig.addColorStop(0, "#ffd36a"); ig.addColorStop(0.7, "#c98a1c"); ig.addColorStop(1, "#6b430a");
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(e.x + ox, e.y + oy, ir, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0b0805";
        ctx.beginPath(); ctx.arc(e.x + ox, e.y + oy, ir * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.beginPath(); ctx.arc(e.x + ox - ir * 0.25, e.y + oy - ir * 0.3, ir * 0.16, 0, Math.PI * 2); ctx.fill();
        // heavy upper lid = cool, unimpressed look
        ctx.fillStyle = "#1a1310";
        ctx.fillRect(e.x - w, e.y - h * 1.6, w * 2, h * 1.25);
        ctx.restore();
      }
    };

    // The shades themselves, drawn as a solid overlay so they can slide down the nose.
    const drawShades = (pts, drop, a) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.globalAlpha = a;
      const L = pts[0], R = pts[pts.length - 1];
      for (const e of pts) {
        const x = e.x, y = e.y + drop, rx = e.rx * 1.0, ry = e.ry * 1.05;
        const g = ctx.createLinearGradient(x, y - ry, x, y + ry);
        g.addColorStop(0, "#2a2a30"); g.addColorStop(1, "#050507");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 1.6;
        ctx.stroke();
        // little reflection
        ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.45, ry * 0.3, -0.3, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
      }
      // bridge + temple arms
      ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(L.x + L.rx * 1.05, L.y + drop - L.ry * 0.9);
      ctx.quadraticCurveTo((L.x + R.x) / 2, (L.y + R.y) / 2 + drop - L.ry * 1.4, R.x - R.rx * 1.05, R.y + drop - R.ry * 0.9);
      ctx.moveTo(L.x - L.rx * 1.1, L.y + drop - L.ry * 0.6); ctx.lineTo(L.x - L.rx * 1.6, L.y - L.ry * 0.8);
      ctx.moveTo(R.x + R.rx * 1.1, R.y + drop - R.ry * 0.6); ctx.lineTo(R.x + R.rx * 1.6, R.y - R.ry * 0.8);
      ctx.stroke();
      ctx.restore();
    };

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = parent.clientWidth;
      H = parent.clientHeight;
      // Page not laid out yet (e.g. hidden tab): wait for the ResizeObserver to call us again.
      if (W < 2 || H < 2) { particles = []; return; }
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      try {
        ({ particles, rect, revealSrc } = buildParticles(src, W, H, minB()));
      } catch {
        // Cross-origin image can't be sampled; fall back to the placeholder.
        src = fallbackPortrait();
        ({ particles, rect, revealSrc } = buildParticles(src, W, H));
      }
      assignDepth();
      // Eruption: every dot starts inside the loader ring and flies out to its place,
      // nearest dots first (so the head forms before the shoulders), like the reference video.
      origin = { x: W / 2, y: H / 2 };
      let maxD = 1;
      for (const p of particles) maxD = Math.max(maxD, Math.hypot(p.hx - origin.x, p.hy - origin.y));
      for (const p of particles) {
        const d = Math.hypot(p.hx - origin.x, p.hy - origin.y);
        // launch in order of distance from the ring, with quick flights, so the figure
        // appears at full size and grows outward (instead of a shrunken ball expanding)
        p.delay = (d / maxD) * 1.25 + Math.random() * 0.15;
        p.dur = 0.35 + Math.random() * 0.3;
        p.arc = (Math.random() - 0.5) * 0.18;
        if (intro >= 1) { p.x = p.hx; p.y = p.hy; } else { p.x = origin.x; p.y = origin.y; }
        p.vx = p.vy = 0;
      }
    };

    const frame = (t) => {
      ctx.clearRect(0, 0, W, H);
      const now = t * 0.001;
      if (state.current.started && introStart < 0) introStart = now;
      const since = introStart < 0 ? -1 : now - introStart;
      intro = since < 0 ? 0 : Math.min(1, since / 2.4);
      const target = state.current.revealed ? 1 : 0;
      reveal += (target - reveal) * 0.045;
      if (Math.abs(target - reveal) < 0.001) reveal = target;
      const cutY = rect.y - 20 + (rect.h + 40) * reveal; // above cutY: photo, below: dots

      // Ease the head toward the cursor (or back to centre when the cursor leaves).
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      // With no cursor or finger on the hero (always the case on phones until touched),
      // he slowly looks around on his own so the head turn is still visible.
      const idle = !mouse.active && intro >= 1 && !reducedMotion();
      const tYaw = mouse.active
        ? clamp((mouse.x - pivot.x) / (W * 0.45)) * MAX_YAW
        : idle ? Math.sin(now * 0.45) * MAX_YAW * 0.55 : 0;
      const tPitch = mouse.active
        ? clamp((mouse.y - pivot.y) / (H * 0.5)) * MAX_PITCH
        : idle ? Math.sin(now * 0.31 + 1) * MAX_PITCH * 0.4 : 0;
      yaw += (tYaw - yaw) * 0.07;
      pitch += (tPitch - pitch) * 0.07;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

      if (reveal > 0.001) {
        // The photo is flat, so fake the turn with a slight shift + squash.
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, cutY);
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(revealSrc, rect.x, rect.y, rect.w, rect.h);
        ctx.restore();
        if (reveal < 0.995) {
          const gr = ctx.createLinearGradient(0, cutY - 30, 0, cutY);
          gr.addColorStop(0, "rgba(255,90,40,0)");
          gr.addColorStop(1, "rgba(255,90,40,.55)");
          ctx.fillStyle = gr;
          ctx.fillRect(rect.x, cutY - 30, rect.w, 30);
        }
      }

      const R = W < 700 ? 60 : 90, k = 0.06, damp = 0.86, time = t * 0.001;
      const still = reducedMotion();

      // Paw wave: a short burst of waving every few seconds once the intro is done.
      let wave = 0;
      if (!still && intro >= 1 && CONFIG.paw) {
        const prog = (time % WAVE_EVERY) / WAVE_FOR;
        if (prog < 1) wave = Math.sin(Math.PI * prog) * WAVE_ANGLE * Math.sin(prog * Math.PI * 2 * 2.5);
      }
      const pull = k * (0.3 + intro * 0.7);
      let pending = 0; // dots still waiting inside the ring
      for (const p of particles) {
        if (since < 0) break; // nothing until the loader hits 100
        // Paw: rotate the home position around the wrist.
        let hx = p.hx, hy = p.hy;
        if (wave && p.pw > 0) {
          const a = wave * p.pw, ca = Math.cos(a), sa = Math.sin(a);
          const wx = hx - wrist.x, wy = hy - wrist.y;
          hx = wrist.x + wx * ca - wy * sa;
          hy = wrist.y + wx * sa + wy * ca;
        }
        // Head: rotate around the neck pivot, then project with perspective.
        const dx = hx - pivot.x, dy = hy - pivot.y;
        const x1 = dx * cy + p.z * sy;
        const z1 = -dx * sy + p.z * cy;
        const y2 = dy * cp + z1 * sp;
        const z2 = -dy * sp + z1 * cp;
        const f = PERSPECTIVE / (PERSPECTIVE - z2 * 0.6);
        const tx = hx + (pivot.x + x1 * f - hx) * p.w;
        const ty = hy + (pivot.y + y2 * f - hy) * p.w;

        // Eruption flight (first ~2.4 s): eased, slightly curved path out of the ring, glowing hot.
        if (intro < 1) {
          const el = since - p.delay;
          if (el < 0) { pending++; continue; }
          if (el < p.dur) {
            const u = el / p.dur, e = 1 - Math.pow(1 - u, 3);
            const ddx = tx - origin.x, ddy = ty - origin.y, bend = Math.sin(Math.PI * u) * p.arc;
            p.x = origin.x + ddx * e - ddy * bend;
            p.y = origin.y + ddy * e + ddx * bend;
            p.vx = p.vy = 0;
            // flying dots are faint dust that solidifies as it lands (no streaks)
            ctx.globalAlpha = 0.15 + 0.85 * u * u;
            ctx.fillStyle = u < 0.6 ? "rgb(255,105,35)" : p.c;
            ctx.fillRect(p.x, p.y, p.s, p.s);
            ctx.globalAlpha = 1;
            continue;
          }
        }

        const mx = p.x - mouse.x, my = p.y - mouse.y, d2 = mx * mx + my * my;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1, push = (1 - d / R) * 5;
          p.vx += (mx / d) * push;
          p.vy += (my / d) * push;
        }
        p.vx += (tx + Math.sin(time * 1.6 + p.ph) * 0.35 - p.x) * pull;
        p.vy += (ty + Math.cos(time * 1.3 + p.ph) * 0.35 - p.y) * pull;
        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx;
        p.y += p.vy;
        if (reveal > 0.001 && ty < cutY) continue;
        const s = p.s * (1 + (f - 1) * p.w);
        if (p.gold && !still) {
          // gold twinkle: each gold dot flares briefly at its own random moment
          const tw = Math.pow(Math.max(0, Math.sin(time * 1.9 + p.ph * 13)), 60);
          if (tw > 0.15) {
            const S = s * (1 + tw * 1.8), L = s * 3.5 * tw;
            ctx.fillStyle = "#fff4cf";
            ctx.fillRect(p.x - S / 2, p.y - S / 2, S, S);
            ctx.fillRect(p.x - L, p.y - 0.4, L * 2, 0.8);
            ctx.fillRect(p.x - 0.4, p.y - L, 0.8, L * 2);
            continue;
          }
        }
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, s, s);
      }

      // Hot core inside the ring that burns out as the dots leave it.
      if (since >= 0 && since < 2.2 && particles.length) {
        const a = Math.min(1, (pending / particles.length) * 1.3 + Math.max(0, 0.7 - since));
        if (a > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const R0 = 16 + 26 * a;
          const g = ctx.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, R0);
          g.addColorStop(0, `rgba(255,236,200,${a})`);
          g.addColorStop(0.35, `rgba(255,110,30,${a * 0.85})`);
          g.addColorStop(1, "rgba(255,60,10,0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(origin.x, origin.y, R0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // Sunglasses peek: hovering the face (dots view only) slides the shades down the nose.
      if (!still && intro >= 1 && reveal < 0.5 && CONFIG.lenses?.length) {
        if (mouse.active && time > peekReadyAt) {
          const nx = (mouse.x - head.cx) / (head.rx * 0.7), ny = (mouse.y - head.cy) / (head.ry * 0.8);
          if (nx * nx + ny * ny < 1) { peekUntil = time + PEEK_HOLD; peekReadyAt = time + PEEK_COOLDOWN; }
        }
        const target = time < peekUntil ? 1 : 0;
        peek += (target - peek) * (target ? 0.14 : 0.1);
        if (peek > 0.01) {
          const pts = lensPoints(cy, sy, cp, sp);
          const drop = pts[0].ry * 3.6 * peek;
          drawEyes(pts, Math.min(1, peek * 1.6));
          drawShades(pts, drop, Math.min(1, peek * 5));
        }
      } else {
        peek = 0;
      }

      // Sunglasses glint (on the dots, or on the photo once revealed).
      if (!still && intro >= 1 && peek < 0.01) {
        const g = (time % GLINT_EVERY) / GLINT_FOR;
        if (g < 1) drawGlint(g, cy, sy, cp, sp, reveal > 0.5);
      }
      if (visible) raf = requestAnimationFrame(frame);
      else running = false;
    };
    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    // Track the cursor over the whole hero so the face follows it anywhere on screen.
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
      mouse.active = false;
    };
    // Touch: a finger on the hero acts like the cursor (tap the face to make him peek);
    // lifting it hands the head back to the idle look-around.
    const onDown = (e) => { if (e.pointerType !== "mouse") onMove(e); };
    const onUp = (e) => { if (e.pointerType !== "mouse") onLeave(); };

    layout();
    start();
    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);
    parent.addEventListener("pointerdown", onDown);
    parent.addEventListener("pointerup", onUp);
    parent.addEventListener("pointercancel", onUp);
    const ro = new ResizeObserver(layout);
    ro.observe(parent);
    // Save battery: stop drawing while the hero is off screen.
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) start();
    });
    io.observe(parent);

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      ro.disconnect();
      io.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      parent.removeEventListener("pointerdown", onDown);
      parent.removeEventListener("pointerup", onUp);
      parent.removeEventListener("pointercancel", onUp);
    };
  }, [photo]);

  return (
    <canvas
      ref={canvasRef}
      className={`stage${revealed ? " is-revealed" : ""}`}
      role="img"
      aria-label={CONFIG.portraitAlt || `Portrait of ${CONFIG.name}`}
    />
  );
}
