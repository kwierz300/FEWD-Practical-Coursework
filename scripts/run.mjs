// Runs an npm command inside one part of the project, e.g.
//   node scripts/run.mjs server test          ->  npm test      (in server/)
//   node scripts/run.mjs study-planner-frontend run lint
// Used by the scripts in the main package.json (test, lint, build, seed).

import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { childEnv } from "./npmEnv.mjs";

// Safety guard: never start this script again from inside itself.
if (process.env.STUDY_PLANNER_RUN) {
  console.error("scripts/run.mjs was started again from inside itself - stopped.");
  process.exit(1);
}

const [folder, ...npmArgs] = process.argv.slice(2);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const result = spawnSync(`npm ${npmArgs.join(" ")}`, {
  cwd: join(root, folder),
  env: childEnv("STUDY_PLANNER_RUN"), // runs as if typed inside that folder
  shell: true, // needed to run npm on Windows (npm.cmd)
  stdio: "inherit",
});
process.exit(result.status ?? 1);
