import { useEffect, useState } from "react";
import { CONFIG } from "./config.js";
import { loadImage } from "./lib/particles.js";
import Loader from "./components/Loader.jsx";
import Nav from "./components/Nav.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Timeline from "./components/Timeline.jsx";
import Dialogue from "./components/Dialogue.jsx";
import Ticker from "./components/Ticker.jsx";
import RichCalc from "./components/RichCalc.jsx";
import SecretCode from "./components/SecretCode.jsx";
import Trophies from "./components/Trophies.jsx";
import Footer from "./components/Footer.jsx";
import PhotoDrop from "./components/PhotoDrop.jsx";

export default function App() {
  const [photo, setPhoto] = useState(null); // HTMLImageElement, or null → placeholder silhouette
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    document.title = `${CONFIG.name} — ${CONFIG.role}`;
    loadImage(CONFIG.photo)
      .then(setPhoto)
      .catch(() => console.info(`No photo at public${CONFIG.photo} yet; using the placeholder.`))
      .finally(() => setPhotoLoaded(true));
  }, []);

  // While booting, only the loader ring shows over the hero; everything else fades in after.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    document.body.style.overflow = loaded ? "" : "hidden";
    document.documentElement.classList.toggle("booting", !loaded);
  }, [loaded]);

  return (
    <>
      <Loader ready={photoLoaded} onDone={() => setLoaded(true)} />
      <PhotoDrop onPhoto={setPhoto} />
      <Ticker />
      <Nav />
      <SecretCode />
      <Hero photo={photo} started={loaded} />
      <main>
        <Dialogue />
        <About />
        <RichCalc />
        <Projects />
        <Timeline />
        <Trophies />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
