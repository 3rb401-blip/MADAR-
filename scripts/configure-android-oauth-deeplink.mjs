import { readFile, writeFile } from "node:fs/promises";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
let manifest = await readFile(manifestPath, "utf8");

if (manifest.includes('android:scheme="com.madar.marketplace"')) {
  console.log("MADAR Google OAuth deep link is already configured.");
  process.exit(0);
}

const activity = /(<activity\\b[^>]*android:name="[^"]*MainActivity"[^>]*>)([\\s\\S]*?)(<\\/activity>)/;
if (!activity.test(manifest)) {
  throw new Error("Could not find MainActivity in AndroidManifest.xml; refusing to modify an unknown activity.");
}

const intentFilter = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.madar.marketplace" android:host="login-callback" />
            </intent-filter>`;

manifest = manifest.replace(activity, `$1$2${intentFilter}
        $3`);
await writeFile(manifestPath, manifest);
console.log("Configured com.madar.marketplace://login-callback for Google OAuth.");
