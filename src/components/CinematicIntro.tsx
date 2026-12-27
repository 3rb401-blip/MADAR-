import { useEffect, useState } from "react";
import "./cinematic-intro.css";

/** Lightweight, once-per-session cinematic brand reveal. */
export default function CinematicIntro() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem("madar-cinematic-intro-seen") !== "1";
    } catch {
      return true;
    }
  });
  const [lightTheme, setLightTheme] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: light)");
    const updateTheme = () => setLightTheme(preference.matches);
    preference.addEventListener?.("change", updateTheme);
    return () => preference.removeEventListener?.("change", updateTheme);
  }, []);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem("madar-cinematic-intro-seen", "1");
    } catch {
      // Continue without session storage.
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setVisible(false), reducedMotion ? 700 : 8000);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`madar-cinematic-intro ${lightTheme ? "intro-light" : "intro-dark"}`}
      role="status"
      aria-label="MADAR — Empire of Stones"
    >
      <div className="madar-intro-backdrop" aria-hidden="true">
        <span className="madar-intro-grain" />
        <span className="madar-intro-beam madar-intro-beam-a" />
        <span className="madar-intro-beam madar-intro-beam-b" />
        <span className="madar-intro-horizon" />
        <span className="madar-intro-dust madar-intro-dust-a" />
        <span className="madar-intro-dust madar-intro-dust-b" />
        <span className="madar-intro-dust madar-intro-dust-c" />
      </div>

      <div className="madar-intro-scene">
        <div className="madar-intro-pretitle">A NEW WORLD OF NATURAL STONE</div>
        <div className="madar-intro-monolith" aria-hidden="true">
          <span className="madar-intro-stone-face" />
          <span className="madar-intro-stone-edge" />
          <span className="madar-intro-stone-light" />
        </div>
        <div className="madar-intro-emblem">
          <span className="madar-intro-orbit madar-intro-orbit-outer" />
          <span className="madar-intro-orbit madar-intro-orbit-inner" />
          <span className="madar-intro-orbit-core" />
          <img
            src={lightTheme ? "/madar-icon-light.svg?v=1" : "/madar-icon.svg?v=7"}
            alt=""
            className="madar-intro-logo"
          />
          <span className="madar-intro-glint" />
        </div>
        <div className="madar-intro-brand">
          <strong>MADAR</strong>
          <span className="madar-intro-brand-rule" />
          <span className="madar-intro-tagline">EMPIRE OF STONES</span>
          <span className="madar-intro-arabic">من قلب الحجر... إلى آفاق العالم</span>
        </div>
        <div className="madar-intro-enter">THE WORLD IS YOURS TO DISCOVER</div>
      </div>

      <div className="madar-intro-progress" aria-hidden="true">
        <span />
      </div>
      <button
        className="madar-intro-skip"
        type="button"
        onClick={() => setVisible(false)}
        aria-label="تخطي المقدمة"
      >
        تخطي <span aria-hidden="true">/</span> SKIP
      </button>
    </div>
  );
}
