import { CONFIG } from "../config.js";

export default function Nav() {
  const n = CONFIG.nav || { about: "About", work: "Work", contact: "Contact" };
  return (
    <nav className="nav">
      <a href="#top">{CONFIG.name}</a>
      <div className="links">
        <a href="#about">{n.about}</a>
        <a href="#work">{n.work}</a>
        <a href="#contact">{n.contact}</a>
      </div>
    </nav>
  );
}
