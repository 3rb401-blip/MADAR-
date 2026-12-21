// MADAR FUTURE MOTION — lightweight, progressive enhancement for real marketplace elements.
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const device = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number; connection?: { saveData?: boolean; effectiveType?: string } };
const lowEnd = (device.deviceMemory !== undefined && device.deviceMemory <= 2) ||
  (device.hardwareConcurrency !== undefined && device.hardwareConcurrency <= 4) ||
  device.connection?.saveData === true ||
  ["slow-2g", "2g", "3g"].includes(device.connection?.effectiveType || "");
if (!reduced && !lowEnd && !((window as Window & { __madarFutureMotion?: boolean }).__madarFutureMotion)) {
  (window as Window & { __madarFutureMotion?: boolean }).__madarFutureMotion = true;
  const root = document.documentElement;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scrollY = window.scrollY;

  const updateDepth = () => {
    frame = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    root.style.setProperty("--madar-scroll-progress", String(Math.min(1, scrollY / max)));
    root.style.setProperty("--madar-scroll-depth", (scrollY * -0.035).toFixed(1) + "px");
    root.style.setProperty("--madar-pointer-x", pointerX.toFixed(1) + "px");
    root.style.setProperty("--madar-pointer-y", pointerY.toFixed(1) + "px");
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(updateDepth); };
  window.addEventListener("scroll", () => { scrollY = window.scrollY; schedule(); }, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || window.innerWidth < 760) return;
    pointerX = (event.clientX / Math.max(1, innerWidth) - .5) * 12;
    pointerY = (event.clientY / Math.max(1, innerHeight) - .5) * 10;
    schedule();
  }, { passive: true });
  updateDepth();

  const attachTilt = (element: HTMLElement) => {
    if (element.dataset.madarTilt === "1") return;
    element.dataset.madarTilt = "1";
    element.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || innerWidth < 760) return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width) - .5;
      const y = (event.clientY - rect.top) / Math.max(1, rect.height) - .5;
      element.style.setProperty("--tilt-x", (y * -3.2).toFixed(2) + "deg");
      element.style.setProperty("--tilt-y", (x * 4.2).toFixed(2) + "deg");
    }, { passive: true });
    element.addEventListener("pointerleave", () => {
      element.style.setProperty("--tilt-x", "0deg");
      element.style.setProperty("--tilt-y", "0deg");
    }, { passive: true });
  };

  const scan = () => {
    document.querySelectorAll<HTMLElement>(".market-highlight-card,.stone-card,.feature-card,.journey-card").forEach(attachTilt);
  };
  scan();
  const observer = new MutationObserver(() => scan());
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
}
export {};
