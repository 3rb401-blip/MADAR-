import type { Page, Theme } from "./constants";

export function getCurrentPage(): Page {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/catalog") return "market";
  if (path === "/market" || path === "/compare") return "market";
  if (path === "/favorites") return "favorites";
  if (path === "/services" || path === "/suppliers") return "traders";
  if (path === "/dashboard/new-listing") return "listing-create";
  if (path === "/dashboard") return "dashboard";
  if (path === "/traders") return "traders";
  if (path === "/admin") return "admin";
  if (path === "/messages") return "messages";
  if (path === "/notifications") return "notifications";
  if (path === "/profile" || path.startsWith("/profile/")) return "profile";
  if (path.startsWith("/product/")) return "product";
  return "home";
}

export function getProfileTargetId(): string | null {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path.startsWith("/profile/") ? decodeURIComponent(path.slice(9)) : null;
}

export type KnownGoogleAccount = { email: string; lastUsedAt: number };

export function getKnownGoogleAccounts(): KnownGoogleAccount[] {
  try {
    const saved = JSON.parse(localStorage.getItem("madar-known-google-accounts") || "[]");
    return Array.isArray(saved) ? saved.filter((item) => typeof item?.email === "string").slice(0, 8) : [];
  } catch { return []; }
}

export function rememberGoogleAccount(email: string, current: KnownGoogleAccount[]): KnownGoogleAccount[] {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return current;
  const next = [{ email: normalized, lastUsedAt: Date.now() }, ...current.filter((item) => item.email !== normalized)].slice(0, 8);
  try { localStorage.setItem("madar-known-google-accounts", JSON.stringify(next)); } catch { /* Keep account switching available for this session. */ }
  return next;
}

export function forgetGoogleAccount(email: string, current: KnownGoogleAccount[]): KnownGoogleAccount[] {
  const normalized = email.trim().toLowerCase();
  const next = current.filter((item) => item.email.trim().toLowerCase() !== normalized);
  try { localStorage.setItem("madar-known-google-accounts", JSON.stringify(next)); } catch { /* The in-memory list is still updated. */ }
  return next;
}

export function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem("madar-theme");
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}
