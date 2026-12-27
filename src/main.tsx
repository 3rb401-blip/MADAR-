import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import CinematicIntro from "./components/CinematicIntro";
import "./styles.css";
import "./modern-foundation.css";
import "./modern-experience.css";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
    <CinematicIntro />
  </React.StrictMode>
);

// Register the production service worker so installable web apps can receive
// MADAR notifications and handle notification taps consistently.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.error("MADAR service worker registration failed", error);
    });
  });
}
