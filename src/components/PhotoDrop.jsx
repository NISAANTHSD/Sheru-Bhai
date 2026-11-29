import { useEffect, useState } from "react";
import { loadImage } from "../lib/particles.js";

/** Drag any image onto the page to preview it as the dotted portrait. */
export default function PhotoDrop({ onPhoto }) {
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let depth = 0;
    const enter = (e) => { e.preventDefault(); depth++; setDragging(true); };
    const leave = () => { if (--depth <= 0) { depth = 0; setDragging(false); } };
    const over = (e) => e.preventDefault();
    const drop = (e) => {
      e.preventDefault();
      depth = 0;
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (!f || !f.type.startsWith("image/")) return;
      const url = URL.createObjectURL(f);
      loadImage(url).then(onPhoto).catch(() => {});
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [onPhoto]);

  return dragging ? <div className="drop">Drop your photo to turn it into dots</div> : null;
}
