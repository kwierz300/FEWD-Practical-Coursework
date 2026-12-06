// Starts the back end (server/) and the front end (study-planner-frontend/)
// together, so the whole app runs with one command: `npm run dev`.
// No extra packages are needed - only Node's built-in modules.
// Ctrl+C stops both. If one part stops (e.g. port already in use), the other
// is stopped too, so nothing is left running in the background.
//
// Both parts are started directly with Node (the same commands as
// `npm start` in server/ and `npm run dev` in the front end), not through
// npm. This avoids extra console windows and the Windows question
// "Terminate batch job (Y/N)?" when Ctrl+C is pressed.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { childEnv } from "./npmEnv.mjs";

// Safety guard: never start this script again from inside itself.
if (process.env.STUDY_PLANNER_RUNNING) {
  console.error("scripts/dev.mjs is already running.");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const isWindows = process.platform === "win32";
const env = childEnv("STUDY_PLANNER_RUNNING"); // children run as if started in their own folder

const serverDir = join(root, "server");
const webDir = join(root, "study-planner-frontend");

// Friendly message instead of a long error if `npm install` was not run yet.
const missing = [serverDir, webDir].filter((dir) => !existsSync(join(dir, "node_modules")));
if (missing.length > 0) {
  console.error("Packages are not installed yet.");
  console.error("Run `npm install` in this folder first (it installs both parts).");
  process.exit(1);
}

// Vite's start file, read from its package.json ("bin" field).
const vitePackage = JSON.parse(readFileSync(join(webDir, "node_modules", "vite", "package.json"), "utf8"));
const viteBin = typeof vitePackage.bin === "string" ? vitePackage.bin : vitePackage.bin.vite;

const parts = [
  // same as "start": "node app.js" in server/package.json
  { name: "server", cwd: serverDir, args: ["app.js"], colour: "\x1b[36m" }, // cyan
  // same as "dev": "vite" in study-planner-frontend/package.json
  { name: "web", cwd: webDir, args: [join(webDir, "node_modules", "vite", viteBin)], colour: "\x1b[35m" }, // magenta
];

console.log("Starting the Student Study Planner...");
console.log("  API:  http://localhost:3000/api");
console.log("  App:  http://localhost:5173   <- open this in the browser");
console.log("Press Ctrl+C to stop both.\n");

// Prints each line of a child's output with a coloured [server] / [web] label.
const pipeWithLabel = (stream, part, target) => {
  let buffer = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop(); // keep an unfinished line for the next chunk
    for (const line of lines) target.write(`${part.colour}[${part.name}]\x1b[0m ${line}\n`);
  });
  stream.on("end", () => {
    if (buffer) target.write(`${part.colour}[${part.name}]\x1b[0m ${buffer}\n`);
  });
};

let stopping = false;
let exitCode = 0;

const children = parts.map((part) => {
  const child = spawn(process.execPath, part.args, {
    cwd: part.cwd,
    env,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  pipeWithLabel(child.stdout, part, process.stdout);
  pipeWithLabel(child.stderr, part, process.stderr);
  child.on("exit", (code) => {
    // Short wait: after Ctrl+C a part may stop a moment before this script
    // hears about Ctrl+C itself - that is a normal stop, not a crash.
    setTimeout(() => {
      if (stopping) return;
      console.log(`\n[${part.name}] stopped${code ? ` with code ${code}` : ""} - stopping the other part too.`);
      exitCode = code || 0;
      stopAll();
    }, 200);
  });
  return child;
});

// Stops a child and anything it started.
const stopChild = (child) => {
  if (child.exitCode !== null || child.signalCode !== null) return;
  try {
    if (isWindows) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
    else child.kill("SIGTERM");
  } catch {
    // already stopped
  }
};

function stopAll() {
  if (stopping) return;
  stopping = true;
  children.forEach(stopChild);
  setTimeout(() => {
    console.log("Both parts stopped.");
    process.exit(exitCode);
  }, 300);
}

process.on("SIGINT", stopAll); // Ctrl+C
process.on("SIGTERM", stopAll);
process.on("SIGHUP", stopAll); // terminal window closed
process.on("exit", () => children.forEach(stopChild)); // last safety net: never leave a part running
