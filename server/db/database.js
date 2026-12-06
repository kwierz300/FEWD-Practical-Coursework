// Sets up the NeDB databases for users and tasks.

import Datastore from "nedb-promises";
import { fileURLToPath } from "node:url";

// Paths are built from this file's location, so the server works
// no matter which folder it is started from.
const dbPath = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url));

export const taskDB = Datastore.create({
  filename: dbPath("tasks.db"),
  autoload: true,
});

export const userDB = Datastore.create({
  filename: dbPath("users.db"),
  autoload: true,
});

// The database itself refuses a second user with the same username,
// even if two registrations arrive at exactly the same time.
userDB.ensureIndex({ fieldName: "username", unique: true }).catch((err) => {
  console.error("Could not create the unique username index:", err.message);
});
