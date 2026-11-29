import { useEffect, useState } from "react";
import { CONFIG } from "../config.js";
import CoinShower from "./CoinShower.jsx";

/**
 * Easter egg: typing the secret word anywhere (outside text fields) triggers a full-screen
 * coin storm, a quake and a giant "TADBAN!" flash.
 */
export default function SecretCode() {
  const word = (CONFIG.secretWord || "").toLowerCase();
  const [fire, setFire] = useState(0);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (!word) return;
    let buf = "";
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-word.length);
      if (buf === word) {
        buf = "";
        setFire((n) => n + 1);
        setFlash(true);
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) {
          document.documentElement.classList.add("quake");
          setTimeout(() => document.documentElement.classList.remove("quake"), 700);
        }
        setTimeout(() => setFlash(false), 1600);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [word]);

  if (!word) return null;
  return (
    <div className="secret" aria-hidden={!flash}>
      {fire > 0 && <CoinShower fire={fire} count={220} />}
      {flash && <div className="secret-flash" role="status">TADBAN!</div>}
    </div>
  );
}
