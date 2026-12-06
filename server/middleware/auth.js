import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";

// Checks the JWT sent in the Authorization header.
// Accepts "Bearer <token>" and, for compatibility, a plain token.
export const authenticate = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : header;

  if (!token) {
    return res.status(401).json({ error: "Please log in." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = { userId: decoded.userId, username: decoded.username };
    next();
  } catch {
    res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
};
