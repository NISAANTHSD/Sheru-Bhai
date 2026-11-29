import { CONFIG } from "../config.js";

export default function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} {CONFIG.name}</span>
      {CONFIG.secretHint && <span className="footer-hint">{CONFIG.secretHint}</span>}
      <span>{CONFIG.footerNote}</span>
    </footer>
  );
}
