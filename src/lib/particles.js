// Canvas helpers for the dotted portrait.

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Stylised silhouette used until public/me.png exists (or a photo is dropped on the page).
export function fallbackPortrait() {
  const c = document.createElement("canvas");
  c.width = 600;
  c.height = 760;
  const g = c.getContext("2d");
  const shade = (x, y, r, a, b) => {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, a);
    gr.addColorStop(1, b);
    return gr;
  };
  g.fillStyle = shade(300, 760, 420, "#d9d9d9", "#3a3a3a");
  g.beginPath();
  g.moveTo(40, 760);
  g.bezierCurveTo(50, 600, 150, 545, 240, 520);
  g.lineTo(360, 520);
  g.bezierCurveTo(450, 545, 550, 600, 560, 760);
  g.fill();
  g.fillStyle = "#2a2a2a";
  g.beginPath(); g.moveTo(255, 520); g.lineTo(300, 620); g.lineTo(345, 520); g.fill();
  g.fillStyle = shade(300, 470, 80, "#cfcfcf", "#555");
  g.fillRect(250, 400, 100, 130);
  g.fillStyle = shade(300, 300, 140, "#f2f2f2", "#4a4a4a");
  g.beginPath(); g.ellipse(300, 300, 108, 138, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = shade(300, 95, 60, "#888", "#222");
  g.beginPath(); g.ellipse(300, 105, 62, 50, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#333";
  g.beginPath(); g.ellipse(300, 215, 112, 80, 0, Math.PI, 0); g.fill();
  g.fillStyle = "#555";
  [[258, 300], [342, 300]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 14, 7, 0, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = "#777";
  g.beginPath(); g.ellipse(300, 370, 26, 8, 0, 0, Math.PI * 2); g.fill();
  return c;
}

function dotColor(l) {
  const t = Math.min(1, 0.45 + l * 0.9);
  const r = Math.round(200 + 55 * t), g = Math.round(45 + 105 * t * t), b = Math.round(15 + 45 * t * t * t);
  return `rgb(${r},${g},${b})`;
}

// Gold jewellery: warm yellow hue, clearly saturated, not too dark.
function isGold(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const v = max / 255, s = max ? (max - min) / max : 0;
  if (v < 0.4 || s < 0.38 || max !== r) return false;
  const hue = 60 * ((g - b) / (max - min || 1)); // hue when red is the max channel
  return hue >= 28 && hue <= 60;
}

function goldColor(l) {
  const t = Math.min(1, 0.6 + l * 0.5);
  return `rgb(255,${Math.round(205 + 40 * t)},${Math.round(95 + 85 * t * t)})`;
}

// Samples the image into a field of particles positioned inside a W×H stage.
export function buildParticles(src, W, H, minBrightness = 0) {
  const iw = src.naturalWidth || src.width;
  const ih = src.naturalHeight || src.height;
  // fit by height, but never wider than the screen (phones are narrow)
  const h = Math.min(H * 0.86, (W * 0.96 * ih) / iw);
  const w = (h * iw) / ih;
  const rect = { x: (W - w) / 2, y: H - h, w, h };

  const gap = W < 700 ? 3 : 3.4;
  const sw = Math.max(1, Math.round(w / gap)), sh = Math.max(1, Math.round(h / gap));
  const oc = document.createElement("canvas");
  oc.width = sw;
  oc.height = sh;
  const og = oc.getContext("2d", { willReadFrequently: true });
  og.drawImage(src, 0, 0, sw, sh);
  const data = og.getImageData(0, 0, sw, sh).data;

  // If the photo has no transparency, key out the background using the top corners' colour.
  let hasAlpha = false;
  for (let i = 3; i < data.length; i += 16) if (data[i] < 250) { hasAlpha = true; break; }
  const c1 = 0, c2 = (sw - 1) * 4;
  const bg = [0, 1, 2].map((k) => (data[c1 + k] + data[c2 + k]) / 2);

  const particles = [];
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      if (data[i + 3] < 120) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (!hasAlpha && Math.hypot(r - bg[0], g - bg[1], b - bg[2]) < 38) continue;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (!hasAlpha && lum < minBrightness) continue;
      const gold = isGold(r, g, b);
      // outline: a neighbour a couple of samples away is transparent → this dot is on the silhouette edge
      let edge = false;
      if (hasAlpha) {
        const A = (xx, yy) => (xx < 0 || yy < 0 || xx >= sw || yy >= sh ? 0 : data[(yy * sw + xx) * 4 + 3]);
        edge = A(x - 2, y) < 60 || A(x + 2, y) < 60 || A(x, y - 2) < 60 || A(x, y + 2) < 60;
      }
      if (!gold && !edge && Math.random() > 0.45 + lum * 0.8) continue; // darker areas = sparser dots (gold & edges always kept)
      const hx = rect.x + x * gap + (Math.random() - 0.5) * gap;
      const hy = rect.y + y * gap + (Math.random() - 0.5) * gap;
      particles.push({
        hx, hy,
        x: hx + (Math.random() - 0.5) * W * 0.6,
        y: hy + (Math.random() - 0.5) * H * 0.4 + H * 0.2,
        vx: 0, vy: 0,
        l: lum,
        s: gold ? 1.5 + lum * 0.9 : edge ? 1.7 : 0.6 + lum * 1.3,
        ph: Math.random() * 6.28,
        gold,
        edge,
        c: gold ? goldColor(lum) : edge ? "rgb(255,112,40)" : dotColor(lum),
      });
    }
  }
  return { particles, rect, revealSrc: hasAlpha ? src : featherEdges(src, iw, ih) };
}

// Fades the edges of an opaque photo so the revealed image blends into the page.
function featherEdges(src, iw, ih) {
  const c = document.createElement("canvas");
  c.width = iw;
  c.height = ih;
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0, iw, ih);
  g.globalCompositeOperation = "destination-in";
  const side = g.createLinearGradient(0, 0, iw, 0);
  side.addColorStop(0, "rgba(0,0,0,0)");
  side.addColorStop(0.18, "rgba(0,0,0,1)");
  side.addColorStop(0.82, "rgba(0,0,0,1)");
  side.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = side;
  g.fillRect(0, 0, iw, ih);
  const top = g.createLinearGradient(0, 0, 0, ih);
  top.addColorStop(0, "rgba(0,0,0,0)");
  top.addColorStop(0.12, "rgba(0,0,0,1)");
  top.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = top;
  g.fillRect(0, 0, iw, ih);
  return c;
}
