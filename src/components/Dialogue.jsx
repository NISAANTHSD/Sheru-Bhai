import { useEffect, useRef, useState } from "react";
import { CONFIG } from "../config.js";
import CoinShower from "./CoinShower.jsx";

/**
 * Sheru Bhai's famous line, typed out letter by letter when it scrolls into view.
 * When the gold part starts, coins rain down; when the line finishes, the quote shakes.
 * Clicking the quote makes it rain again.
 */
export default function Dialogue() {
  const text = CONFIG.dialogue;
  const gold = CONFIG.dialogueHighlight || "";
  const goldAt = gold ? text.indexOf(gold) : -1;
  const ref = useRef(null);
  const [shown, setShown] = useState(0);
  const [started, setStarted] = useState(false);
  const [coins, setCoins] = useState(0); // bump to fire a coin burst
  const [shake, setShake] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setStarted(true); io.disconnect(); } },
      { threshold: 0.4 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started || shown >= text.length) return;
    const ch = text[shown];
    // pause a little on punctuation for drama
    const delay = /[…,!]/.test(ch) ? 260 : 45;
    const id = setTimeout(() => setShown((n) => n + 1), delay);
    return () => clearTimeout(id);
  }, [started, shown, text]);

  // Coins start pouring the moment the gold words begin; shake once the line lands.
  useEffect(() => {
    if (shown === Math.max(goldAt, 0) + 1 && started) setCoins((c) => c + 1);
    if (shown === text.length && started) {
      setShake(true);
      const id = setTimeout(() => setShake(false), 600);
      return () => clearTimeout(id);
    }
  }, [shown, started, goldAt, text.length]);

  const replay = () => {
    if (shown < text.length) return;
    setCoins((c) => c + 1);
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  if (!text) return null;
  const typed = text.slice(0, shown);
  const plain = goldAt >= 0 ? typed.slice(0, goldAt) : typed;
  const golden = goldAt >= 0 ? typed.slice(goldAt) : "";
  const done = shown >= text.length;

  return (
    <section className="block dialogue" ref={ref} aria-label={CONFIG.dialogueLabel}>
      <CoinShower fire={coins} />
      <div className="eyebrow center">{CONFIG.dialogueLabel}</div>
      <blockquote
        className={`dlg${shake ? " shake" : ""}${done ? " replayable" : ""}`}
        onClick={replay}
        title={done ? "Click to make it rain again" : undefined}
      >
        <span className="dlg-mark" aria-hidden="true">“</span>
        {/* full text for screen readers; animated copy is decorative */}
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {plain}
          {golden && <span className="dlg-gold">{golden}</span>}
          <span className={`dlg-caret${done ? " done" : ""}`} />
        </span>
      </blockquote>
      <div className={`dlg-sign${done ? " in" : ""}`}>— {CONFIG.name}</div>
    </section>
  );
}
