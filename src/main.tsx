import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Select a lighter rendering profile before React mounts on entry-level phones.
const device = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number; connection?: { saveData?: boolean; effectiveType?: string } };
const lowEnd = (device.deviceMemory !== undefined && device.deviceMemory <= 2) ||
  (device.hardwareConcurrency !== undefined && device.hardwareConcurrency <= 4) ||
  device.connection?.saveData === true ||
  ["slow-2g", "2g", "3g"].includes(device.connection?.effectiveType || "");
document.documentElement.dataset.performance = lowEnd ? "lite" : "full";
import "./styles.css";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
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
