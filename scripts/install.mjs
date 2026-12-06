// Runs `npm install` in server/ and study-planner-frontend/ after
// `npm install` in the main folder (called by "postinstall" in package.json).
// No extra packages are needed - only Node's built-in child_process module.

import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { childEnv } from "./npmEnv.mjs";

// Safety guard: never start this script again from inside itself.
if (process.env.STUDY_PLANNER_INSTALLING) process.exit(0);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Each install runs as if typed inside that folder (see npmEnv.mjs).
const env = childEnv("STUDY_PLANNER_INSTALLING");

for (const folder of ["server", "study-planner-frontend"]) {
  console.log(`\n=== npm install in ${folder} ===`);
  const result = spawnSync("npm install", {
    cwd: join(root, folder),
    env,
    shell: true, // needed to run npm on Windows (npm.cmd)
    stdio: "inherit",
  });
  if (result.status !== 0) {
    console.error(`\nnpm install failed in ${folder}. Try running it there by hand: cd ${folder} && npm install`);
    process.exit(result.status || 1);
  }
}

console.log("\nAll packages installed. Start the app with: npm run dev");
