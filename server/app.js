// Starts the Express server, sets up the API routes and handles server errors.

import express from "express";
import cors from "cors";

import taskRoutes from "./routes/tasks.js";
import userRoutes from "./routes/users.js";
import { ensureSeedData } from "./db/seed.js";
import { PORT } from "./config.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "100kb" }));

// ROUTES
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// ROOT
app.get("/", (req, res) => {
  res.send("Study Planner API running");
});

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Error handler: one bad request must not crash the server.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const start = async () => {
  await ensureSeedData();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
};

start();
