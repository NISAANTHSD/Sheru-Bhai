import { useState } from "react";
import { CONFIG } from "../config.js";
import ParticlePortrait from "./ParticlePortrait.jsx";

export default function Hero({ photo, started }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <header className={`hero${revealed ? " revealed" : ""}`} id="top">
      <h1 className="title" style={{ "--chars": CONFIG.title.length }}>
        <span className="title-wrap">
          <span className="dots-t">{CONFIG.title}</span>
          <span className="real-t" aria-hidden="true">{CONFIG.title}</span>
        </span>
        <i className="glint" />
      </h1>

      <ParticlePortrait photo={photo} revealed={revealed} started={started} />

      <button className="pill" onClick={() => setRevealed((r) => !r)}>
        <span className="ic" />
        {revealed ? "Back to dots" : "Reveal"}
      </button>

      <div className="hint">Move your cursor through the dots</div>

      <div className="hero-meta">
        <div>
          <div className="name">{CONFIG.name}</div>
          <div>{CONFIG.role}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div>{CONFIG.location}</div>
          <div>Scroll ↓</div>
        </div>
      </div>
    </header>
  );
}
