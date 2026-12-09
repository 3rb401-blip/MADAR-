import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = path.resolve("public/madar-app-icon.svg");
const root = path.resolve("android/app/src/main/res");
const iconNames = new Set(["ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"]);
let updated = 0;

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(file);
      continue;
    }
    if (!iconNames.has(entry.name)) continue;
    const current = await sharp(file).metadata().catch(() => ({}));
    const width = current.width || 432;
    const height = current.height || width;
    const png = await sharp(source).resize(width, height, { fit: "contain" }).png().toBuffer();
    await writeFile(file, png);
    updated++;
    console.log(`MADAR icon synced: ${path.relative(root, file)} (${width}x${height})`);
  }
}

await walk(root);
if (updated === 0) {
  throw new Error("No Android launcher icon resources were found; refusing to publish a default-icon APK.");
}
console.log(`Updated ${updated} Android launcher icon resources from public/madar-app-icon.svg`);
