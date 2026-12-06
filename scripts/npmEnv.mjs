// Shared helper for scripts/install.mjs and scripts/dev.mjs.
// When npm runs a script, it passes the main folder's settings to it in
// environment variables (for example npm_config_local_prefix = main folder).
// On Windows an `npm` command started from that script can then run in the
// main folder again instead of the sub-folder - and start the same script
// again in a loop. childEnv() removes those settings, so a child `npm ...`
// behaves exactly like typing it inside its own folder.

export const childEnv = (guardName) => {
  const env = { [guardName]: "1" };
  for (const [key, value] of Object.entries(process.env)) {
    const name = key.toLowerCase();
    const fromParentRun =
      name === "npm_config_local_prefix" ||
      name === "npm_config_prefix" ||
      name === "npm_package_json" ||
      name === "npm_command" ||
      name === "init_cwd" ||
      name.startsWith("npm_lifecycle_");
    if (!fromParentRun) env[key] = value;
  }
  return env;
};
