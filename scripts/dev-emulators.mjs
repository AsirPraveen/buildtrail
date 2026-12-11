// npm run dev:emulators — the site on http://localhost:3200 against local Firebase emulators,
// with a "sign in as test admin" button. Nothing touches the real project.
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));

const rules = readFileSync("firestore.rules", "utf8");
writeFileSync("tests/.firestore.e2e.rules", rules.replace(/(request\.auth\.token\.email\.lower\(\) in )\[[^\]]*\]/, "$1['owner@example.com']"));

const env = {
  ...process.env,
  NEXT_DIST_DIR: ".next-emulators",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-buildtrail",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-buildtrail.firebaseapp.com",
  NEXT_PUBLIC_USE_EMULATORS: "true",
  NEXT_PUBLIC_ADMIN_EMAILS: "owner@example.com",
  NEXT_PUBLIC_CLOUDINARY_CLOUD: "",
  NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: "",
};
const dev = `"${process.execPath}" node_modules/next/dist/bin/next dev -p 3200`;
const r = spawnSync(
  process.execPath,
  ["node_modules/firebase-tools/lib/bin/firebase.js", "emulators:exec", "--config", "firebase.e2e.json", "--project", "demo-buildtrail", "--only", "auth,firestore", dev],
  { stdio: "inherit", env },
);
process.exit(r.status ?? 1);
