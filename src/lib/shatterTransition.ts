// MADAR SHATTER — restrained CSS 3D route transition, no heavy runtime dependency.
type TransitionDetail = { x?: number; y?: number };

let lastInteractionPoint: { x: number; y: number } | null = null;
let lastInteractionAt = 0;

function runShatter(detail: TransitionDetail = {}) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.visibilityState === "hidden") return;
  document.querySelectorAll(".madar-shatter-layer").forEach((node) => node.remove());
  const layer = document.createElement("div");
  layer.className = "madar-shatter-layer";
  const recentPoint = Date.now() - lastInteractionAt < 1500 ? lastInteractionPoint : null;
  const x = Math.max(0, Math.min(window.innerWidth, detail.x ?? recentPoint?.x ?? window.innerWidth / 2));
  const y = Math.max(0, Math.min(window.innerHeight, detail.y ?? recentPoint?.y ?? window.innerHeight / 3));
  layer.style.setProperty("--impact-x", x + "px");
  layer.style.setProperty("--impact-y", y + "px");
  const flash = document.createElement("i");
  flash.className = "madar-shatter-flash";
  layer.appendChild(flash);
  const count = window.innerWidth < 640 ? 10 : 18;
  for (let i = 0; i < count; i += 1) {
    const shard = document.createElement("i");
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const distance = (window.innerWidth < 640 ? 70 : 115) + Math.random() * 125;
    shard.className = "madar-shard";
    shard.style.setProperty("--w", (7 + Math.random() * 17) + "px");
    shard.style.setProperty("--h", (12 + Math.random() * 24) + "px");
    shard.style.setProperty("--dx", (Math.cos(angle) * distance) + "px");
    shard.style.setProperty("--dy", (Math.sin(angle) * distance) + "px");
    shard.style.setProperty("--dz", (-35 + Math.random() * 100) + "px");
    shard.style.setProperty("--rx", (Math.random() * 220 - 110) + "deg");
    shard.style.setProperty("--ry", (Math.random() * 260 - 130) + "deg");
    shard.style.setProperty("--rz", (Math.random() * 300 - 150) + "deg");
    shard.style.setProperty("--duration", (850 + Math.random() * 350) + "ms");
    shard.style.setProperty("--delay", Math.random() * 55 + "ms");
    layer.appendChild(shard);
  }
  // A few small fragments linger at the page edges as a short-lived arrival detail.
  for (let i = 0; i < 3; i += 1) {
    const fragment = document.createElement("i");
    fragment.className = "madar-shatter-afterglow";
    fragment.style.setProperty("--edge-x", (i === 0 ? 8 : i === 1 ? 92 : 50) + "%");
    fragment.style.setProperty("--edge-y", (i === 2 ? 88 : 14 + i * 9) + "%");
    fragment.style.setProperty("--edge-rotate", (i * 37 - 28) + "deg");
    fragment.style.setProperty("--edge-delay", (520 + i * 110) + "ms");
    layer.appendChild(fragment);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 3800);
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
  window.addEventListener("madar:page-transition", (event: Event) => runShatter((event as CustomEvent<TransitionDetail>).detail));
}

export {};