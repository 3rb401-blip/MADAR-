import { writeFileSync, readFileSync } from "node:fs";

const origin = "https://madar.3-r-b-401.workers.dev";
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const apiKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

function xmlEscape(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}
function dateOnly(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}
async function fetchAll(table, select, filters = []) {
  const rows = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const url = new URL("/rest/v1/" + table, supabaseUrl);
    url.searchParams.set("select", select);
    url.searchParams.set("limit", String(pageSize));
    for (const [key, value] of filters) url.searchParams.set(key, value);
    const response = await fetch(url, {
      headers: { apikey: apiKey, Authorization: "Bearer " + apiKey, Range: offset + "-" + (offset + pageSize - 1), "Range-Unit": "items" },
    });
    if (!response.ok) throw new Error(table + " sitemap query failed: HTTP " + response.status);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error(table + " returned an unexpected response");
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

async function main() {
  if (!supabaseUrl || !apiKey) {
    console.warn("Sitemap generation skipped: Supabase build credentials are not configured; keeping the committed sitemap.");
    return;
  }
  try {
    const [listings, traders] = await Promise.all([
      fetchAll("hf_listings", "id,updated_at", [["status", "eq.active"]]),
      fetchAll("hf_public_profiles", "user_id,updated_at", [["account_type", "eq.trader"]]),
    ]);
    const urls = [
      { loc: origin + "/", priority: "1.0", freq: "daily" },
      { loc: origin + "/market", priority: "0.9", freq: "daily" },
      { loc: origin + "/traders", priority: "0.8", freq: "daily" },
      ...listings.filter(row => Number.isSafeInteger(Number(row.id))).map(row => ({
        loc: origin + "/product/" + encodeURIComponent(row.id),
        lastmod: dateOnly(row.updated_at), priority: "0.8", freq: "weekly",
      })),
      ...traders.filter(row => typeof row.user_id === "string" && row.user_id.length > 0).map(row => ({
        loc: origin + "/profile/" + encodeURIComponent(row.user_id),
        lastmod: dateOnly(row.updated_at), priority: "0.7", freq: "weekly",
      })),
    ];
    const body = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(item => [
        "  <url>",
        "    <loc>" + xmlEscape(item.loc) + "</loc>",
        item.lastmod ? "    <lastmod>" + item.lastmod + "</lastmod>" : "",
        "    <changefreq>" + item.freq + "</changefreq>",
        "    <priority>" + item.priority + "</priority>",
        "  </url>",
      ].filter(Boolean).join("\n")),
      "</urlset>",
      "",
    ].join("\n");
    writeFileSync("public/sitemap.xml", body, "utf8");
    console.log("Generated sitemap with " + urls.length + " public URLs (" + listings.length + " active products, " + traders.length + " traders).");
  } catch (error) {
    console.error("Sitemap generation failed; retaining the existing sitemap.", error);
    try { readFileSync("public/sitemap.xml", "utf8"); }
    catch { throw error; }
  }
}

await main();
