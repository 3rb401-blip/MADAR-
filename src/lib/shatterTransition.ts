// MADAR SHATTER — cinematic route transition with a restrained arrival layer.
type TransitionDetail = { x?: number; y?: number };
let lastInteractionPoint: { x: number; y: number } | null = null;
let lastInteractionAt = 0;
let activeLayer: HTMLDivElement | null = null;
let cleanupTimer = 0;
let parallaxFrame = 0;

function runShatter(detail: TransitionDetail = {}) {
  const device = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  const lowEnd = document.documentElement.dataset.performance === "lite" ||
    (device.deviceMemory !== undefined && device.deviceMemory <= 2) ||
    (device.hardwareConcurrency !== undefined && device.hardwareConcurrency <= 4) ||
    device.connection?.saveData === true ||
    ["slow-2g", "2g", "3g"].includes(device.connection?.effectiveType || "");
  if (lowEnd || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.visibilityState === "hidden") return;
  activeLayer?.remove();
  window.clearTimeout(cleanupTimer);
  if (parallaxFrame) cancelAnimationFrame(parallaxFrame);

  const layer = document.createElement("div");
  layer.className = "madar-shatter-layer";
  layer.setAttribute("aria-hidden", "true");
  const recentPoint = Date.now() - lastInteractionAt < 1500 ? lastInteractionPoint : null;
  const x = Math.max(0, Math.min(window.innerWidth, detail.x ?? recentPoint?.x ?? window.innerWidth / 2));
  const y = Math.max(0, Math.min(window.innerHeight, detail.y ?? recentPoint?.y ?? window.innerHeight / 3));
  layer.style.setProperty("--impact-x", x + "px");
  layer.style.setProperty("--impact-y", y + "px");

  const portal = document.createElement("i");
  portal.className = "madar-shatter-portal";
  layer.appendChild(portal);
  const flash = document.createElement("i");
  flash.className = "madar-shatter-flash";
  layer.appendChild(flash);

  const mobile = window.innerWidth < 640;
  const count = mobile ? 7 : 12;
  for (let i = 0; i < count; i += 1) {
    const shard = document.createElement("i");
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
    const distance = (mobile ? 62 : 105) + Math.random() * (mobile ? 95 : 145);
    shard.className = "madar-shard";
    shard.style.setProperty("--w", (7 + Math.random() * 18) + "px");
    shard.style.setProperty("--h", (12 + Math.random() * 28) + "px");
    shard.style.setProperty("--dx", (Math.cos(angle) * distance) + "px");
    shard.style.setProperty("--dy", (Math.sin(angle) * distance) + "px");
    shard.style.setProperty("--dz", (-30 + Math.random() * 115) + "px");
    shard.style.setProperty("--rx", (Math.random() * 240 - 120) + "deg");
    shard.style.setProperty("--ry", (Math.random() * 280 - 140) + "deg");
    shard.style.setProperty("--rz", (Math.random() * 320 - 160) + "deg");
    shard.style.setProperty("--duration", (560 + Math.random() * 190) + "ms");
    shard.style.setProperty("--delay", Math.random() * 65 + "ms");
    layer.appendChild(shard);
  }

  // Fragments arrive on the new route, then remain as subtle, non-interactive page ornament.
  for (let i = 0; i < 5; i += 1) {
    const fragment = document.createElement("i");
    fragment.className = "madar-shatter-afterglow";
    fragment.style.setProperty("--edge-x", [8, 92, 50, 17, 84][i] + "%");
    fragment.style.setProperty("--edge-y", [18, 25, 88, 76, 67][i] + "%");
    fragment.style.setProperty("--edge-rotate", (i * 43 - 35) + "deg");
    fragment.style.setProperty("--edge-delay", (610 + i * 75) + "ms");
    layer.appendChild(fragment);
  }

  document.body.appendChild(layer);
  activeLayer = layer;
  const onMove = (event: PointerEvent) => {
    if (!activeLayer || event.pointerType === "touch") return;
    if (parallaxFrame) cancelAnimationFrame(parallaxFrame);
    parallaxFrame = requestAnimationFrame(() => {
      const px = (event.clientX / Math.max(1, window.innerWidth) - .5) * 10;
      const py = (event.clientY / Math.max(1, window.innerHeight) - .5) * 10;
      activeLayer?.style.setProperty("--parallax-x", px.toFixed(2) + "px");
      activeLayer?.style.setProperty("--parallax-y", py.toFixed(2) + "px");
    });
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  cleanupTimer = window.setTimeout(() => {
    window.removeEventListener("pointermove", onMove);
    if (activeLayer === layer) activeLayer = null;
    layer.classList.add("madar-shatter-exit");
    window.setTimeout(() => layer.remove(), 850);
  }, 5200);
}

if (typeof window !== "undefined" && !(window as Window & { __madarShatterInstalled?: boolean }).__madarShatterInstalled) {
  (window as Window & { __madarShatterInstalled?: boolean }).__madarShatterInstalled = true;
  window.addEventListener("pointerdown", (event: PointerEvent) => {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest("button,a,[role=button]")) return;
    lastInteractionPoint = { x: event.clientX, y: event.clientY };
    lastInteractionAt = Date.now();
  }, true);
  window.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = document.activeElement;
    if (!(target instanceof Element)) return;
    const rect = target.getBoundingClientRect();
    lastInteractionPoint = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    lastInteractionAt = Date.now();
  }, true);
  window.addEventListener("madar:modal-transition", (event: Event) => runShatter((event as CustomEvent<TransitionDetail>).detail));
}
export {};
