import { randomBytes } from "node:crypto";

// Central settings for the API.
// Values can be changed with environment variables, but safe defaults are
// provided so the app runs after "npm install" with no extra configuration.

export const PORT = Number(process.env.PORT) || 3000;

// Key used to sign login tokens. If JWT_SECRET is not set, a new random key
// is made every time the server starts, so no fixed key is written in the code
// (nobody can make their own valid token). The only cost: after a restart,
// users simply log in again. In a real deployment set JWT_SECRET.
export const JWT_SECRET = process.env.JWT_SECRET || randomBytes(32).toString("hex");

export const TOKEN_EXPIRY = "2h";
