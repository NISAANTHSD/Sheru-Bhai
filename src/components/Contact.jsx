import { CONFIG } from "../config.js";
import Reveal from "./Reveal.jsx";

export default function Contact() {
  const [a, b] = CONFIG.contactHeading;
  return (
    <section className="block contact" id="contact">
      <Reveal className="eyebrow center">{CONFIG.contactLabel}</Reveal>
      <Reveal as="h2">{a}<br />{b}</Reveal>
      {CONFIG.contactNote && <Reveal as="p" className="contact-note">{CONFIG.contactNote}</Reveal>}
      <Reveal as="a" className="mail" href={`mailto:${CONFIG.email}`}>{CONFIG.email}</Reveal>
      <Reveal className="socials">
        {CONFIG.socials.map((s) => (
          <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
        ))}
      </Reveal>
    </section>
  );
}
