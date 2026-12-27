import { useEffect, useState } from "react";
import "./cinematic-intro.css";

/**
 * A lightweight brand reveal shown once per browser session.
 * The marketplace itself mounts immediately underneath the intro.
 */
export default function CinematicIntro() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem("madar-cinematic-intro-seen") !== "1";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!visible) return;

    try {
      sessionStorage.setItem("madar-cinematic-intro-seen", "1");
    } catch {
      // The intro still works when browser storage is unavailable.
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion ? 450 : 2100;
    const timeout = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="madar-cinematic-intro" role="status" aria-label="MADAR — Empire of Stones">
      <div className="madar-intro-atmosphere" aria-hidden="true" />
      <div className="madar-intro-content">
        <span className="madar-intro-kicker">THE WORLD OF NATURAL STONE</span>
        <div className="madar-intro-emblem">
          <span className="madar-intro-orbit madar-intro-orbit-one" />
          <span className="madar-intro-orbit madar-intro-orbit-two" />
          <img src="/madar-icon.svg?v=7" alt="" className="madar-intro-logo" />
          <span className="madar-intro-glint" />
        </div>
        <div className="madar-intro-wordmark">
          <strong>MADAR</strong>
          <span>EMPIRE OF STONES</span>
        </div>
        <span className="madar-intro-rule" aria-hidden="true" />
      </div>
      <button
        className="madar-intro-skip"
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Skip introduction"
      >
        تخطي <span aria-hidden="true">／</span> SKIP
      </button>
    </div>
  );
}
