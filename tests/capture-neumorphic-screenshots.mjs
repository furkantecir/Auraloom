import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "screenshots");
const artifactDir = "C:\\Users\\FuTe\\.gemini\\antigravity\\brain\\07faf98d-eb0e-4d3a-98a0-0204ec6a348c\\screenshots";

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(artifactDir, { recursive: true });

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
if (!fs.existsSync(chromePath)) {
  throw new Error(`Chrome not found at ${chromePath}`);
}

const previewPath = path.join(root, "tests", "preview", "neumorphic-preview.html");
const fileUrl = "file:///" + previewPath.replace(/\\/g, "/");

const shots = [
  { name: "neumorphic-android-mobile-412x915.png", query: "?view=android", size: "412,915" },
  { name: "neumorphic-desktop-player-1440x900.png", query: "?view=player", size: "1440,900" },
  { name: "neumorphic-desktop-album-1440x900.png", query: "?view=album", size: "1440,900" },
  { name: "neumorphic-desktop-compact-1024x700.png", query: "?view=compact", size: "1024,700" }
];

for (const shot of shots) {
  const dest = path.join(outDir, shot.name);
  const artDest = path.join(artifactDir, shot.name);
  execFileSync(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--virtual-time-budget=3000",
      `--window-size=${shot.size}`,
      `--screenshot=${dest}`,
      `${fileUrl}${shot.query}`
    ],
    { stdio: "inherit" }
  );
  fs.copyFileSync(dest, artDest);
  const stat = fs.statSync(dest);
  console.log(`Captured ${shot.name} (${stat.size} bytes) -> ${dest}`);
}
