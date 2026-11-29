import { CONFIG } from "../config.js";
import Reveal from "./Reveal.jsx";

export default function Timeline() {
  if (!CONFIG.timeline?.length) return null;
  return (
    <section className="block timeline" id="milestones">
      <Reveal className="eyebrow">{CONFIG.timelineLabel}</Reveal>
      <ol className="tl">
        {CONFIG.timeline.map((m) => (
          <Reveal as="li" key={m.year + m.text}>
            <span className="tl-year">{m.year}</span>
            <span className="tl-text">{m.text}</span>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
