import { useEffect, useState } from "react";
import "./cinematic-intro.css";

/** Interactive, once-per-session MADAR cinematic entrance. */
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
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: light)");
    const updateTheme = () => setLightTheme(preference.matches);
    preference.addEventListener?.("change", updateTheme);
    return () => preference.removeEventListener?.("change", updateTheme);
  }, []);

  useEffect(() => {
    if (!visible || entering) return;
    try {
      sessionStorage.setItem("madar-cinematic-intro-seen", "1");
    } catch {
      // The intro remains available when storage is blocked.
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setEntering(true), reducedMotion ? 900 : 10500);
    return () => window.clearTimeout(timeout);
  }, [visible, entering]);

  useEffect(() => {
    if (!entering) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setVisible(false), reducedMotion ? 80 : 1450);
    return () => window.clearTimeout(timeout);
  }, [entering]);

  if (!visible) return null;

  const enter = () => setEntering(true);

  return (
    <div
      className={`madar-cinematic-intro ${lightTheme ? "intro-light" : "intro-dark"} ${entering ? "is-entering" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="مرحبًا بك في MADAR"
    >
      <div className="madar-intro-world" aria-hidden="true">
        <div className="madar-intro-stars" />
        <div className="madar-intro-aurora" />
        <div className="madar-intro-floor" />
        <div className="madar-intro-ring madar-intro-ring-one" />
        <div className="madar-intro-ring madar-intro-ring-two" />
        <div className="madar-intro-pillar">
          <span className="madar-intro-pillar-front" />
          <span className="madar-intro-pillar-side" />
          <span className="madar-intro-pillar-cut" />
        </div>
        <div className="madar-intro-door madar-intro-door-left" />
        <div className="madar-intro-door madar-intro-door-right" />
        <div className="madar-intro-lightwell" />
      </div>

      <div className="madar-intro-content">
        <p className="madar-intro-kicker">A NEW DIMENSION OF NATURAL STONE</p>
        <div className="madar-intro-emblem">
          <span className="madar-intro-orbit orbit-a" />
          <span className="madar-intro-orbit orbit-b" />
          <span className="madar-intro-orbit orbit-c" />
          <img
            src={lightTheme ? "/madar-icon-light.svg?v=1" : "/madar-icon.svg?v=7"}
            alt="MADAR"
            className="madar-intro-logo"
          />
          <span className="madar-intro-spark" />
        </div>
        <div className="madar-intro-wordmark">MADAR</div>
        <div className="madar-intro-divider" />
        <p className="madar-intro-tagline">EMPIRE OF STONES</p>
        <p className="madar-intro-arabic">من قلب الحجر... إلى آفاق العالم</p>
        <button className="madar-intro-enter" type="button" onClick={enter}>
          <span>اكتشف عالم MADAR</span>
          <span className="madar-intro-enter-arrow" aria-hidden="true">↗</span>
        </button>
      </div>

      <div className="madar-intro-bottomline" aria-hidden="true">
        <span>CRAFTED BY NATURE</span>
        <span className="madar-intro-progress"><i /></span>
        <span>BUILT FOR THE WORLD</span>
      </div>
      <button className="madar-intro-skip" type="button" onClick={enter}>
        تخطي المقدمة <span aria-hidden="true">↗</span>
      </button>
      <div className="madar-intro-exit-left" aria-hidden="true" />
      <div className="madar-intro-exit-right" aria-hidden="true" />
    </div>
  );
}
