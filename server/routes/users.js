// Handles user registration and login, including password checks and login tokens.

import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

import { createUser, findUser, UserExistsError } from "../models/userModel.js";
import { validateCredentials } from "../validation/userValidation.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { JWT_SECRET, TOKEN_EXPIRY } from "../config.js";

const router = express.Router();

// REGISTER
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { errors, value } = validateCredentials(req.body);
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Please correct the highlighted fields.", details: errors });
    }

    try {
      const passwordHash = await bcrypt.hash(value.password, 10);
      const user = await createUser({ username: value.username, passwordHash });
      // Never send the password hash back to the client.
      res.status(201).json({ _id: user._id, username: user.username });
    } catch (err) {
      if (err instanceof UserExistsError) {
        return res.status(409).json({ error: err.message, details: { username: err.message } });
      }
      throw err;
    }
  })
);

// LOGIN
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!username || !password) {
      return res.status(400).json({ error: "Enter your username and password." });
    }

    const user = await findUser({ username });
    const valid = user ? await bcrypt.compare(password, user.password) : false;

    // Same message for both cases, so attackers cannot find out which usernames exist.
    if (!valid) {
      return res.status(401).json({ error: "Incorrect username or password." });
    }

    const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, {
      expiresIn: TOKEN_EXPIRY,
    });

    res.json({ token, username: user.username });
  })
);

export default router;
