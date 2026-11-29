import { CONFIG } from "../config.js";
import Reveal from "./Reveal.jsx";
import NetWorth from "./NetWorth.jsx";

function highlight(text, part) {
  const i = part ? text.indexOf(part) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <em>{part}</em>
      {text.slice(i + part.length)}
    </>
  );
}

export default function About() {
  return (
    <section className="block about" id="about">
      <Reveal className="eyebrow">{CONFIG.aboutLabel}</Reveal>
      <Reveal as="p" className="lead">{highlight(CONFIG.about, CONFIG.highlight)}</Reveal>
      {CONFIG.netWorth && <NetWorth {...CONFIG.netWorth} />}
      <div className="grid">
        {CONFIG.stats.map((s) => (
          <Reveal key={s.label} className="stat">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </Reveal>
        ))}
      </div>
      <Reveal className="skills-label">{CONFIG.skillsLabel}</Reveal>
      <Reveal as="ul" className="skills">
        {CONFIG.skills.map((s) => <li key={s}>{s}</li>)}
      </Reveal>
    </section>
  );
}
