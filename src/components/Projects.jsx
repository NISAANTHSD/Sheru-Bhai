import { CONFIG } from "../config.js";
import Reveal from "./Reveal.jsx";

export default function Projects() {
  return (
    <section className="block projects" id="work">
      <Reveal className="eyebrow">{CONFIG.workLabel}</Reveal>
      <div className="list">
        {CONFIG.projects.map((p, i) => (
          <Reveal as="a" key={p.title} className="proj" href={p.url}>
            <span className="n">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
            <span className="tag">{p.tag} ↗</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
