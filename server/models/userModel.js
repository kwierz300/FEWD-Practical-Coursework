// Creates user accounts and finds users in the database.

import { userDB } from "../db/database.js";
import { v4 as uuidv4 } from "uuid";

export class UserExistsError extends Error {}

// passwordHash must already be hashed with bcrypt.
export const createUser = async ({ username, passwordHash }) => {
  const existing = await userDB.findOne({ username });
  if (existing) throw new UserExistsError("Username is already taken.");

  try {
    return await userDB.insert({
      _id: uuidv4(),
      username,
      password: passwordHash,
      createdAt: new Date(),
    });
  } catch (err) {
    // Unique index (see database.js): two registrations at the same moment.
    if (err.errorType === "uniqueViolated") throw new UserExistsError("Username is already taken.");
    throw err;
  }
};

export const findUser = ({ username }) => userDB.findOne({ username });
