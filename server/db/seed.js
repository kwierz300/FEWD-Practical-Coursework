// Creates and resets the test accounts and their example tasks.

import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import { fileURLToPath } from "node:url";
import { userDB, taskDB } from "./database.js";

// Demo accounts. The second user exists to show that users
// can only see their own tasks.
const DEMO_PASSWORD = "password123";
const DEMO_USERS = ["testuser", "seconduser"];

// Date "n" days from today as "YYYY-MM-DD", so the demo data never goes out of date.
const daysFromToday = (n) => {
  const date = new Date();
  date.setDate(date.getDate() + n);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const demoTasks = {
  testuser: [
    {
      title: "Study React hooks",
      module: "Front-End Web Development",
      description: "Focus on useState, useEffect and custom hooks.",
      startDate: daysFromToday(-5),
      deadline: daysFromToday(3),
      priority: "high",
      status: "underway",
      tags: ["react", "hooks"],
      estimatedHours: 5,
      actualHours: 3,
      notes: "Need more practice with useEffect.",
    },
    {
      title: "Write coursework report",
      module: "Front-End Web Development",
      description: "Explain the architecture and state management.",
      startDate: daysFromToday(1),
      deadline: daysFromToday(9),
      priority: "high",
      status: "not-started",
      tags: ["report", "architecture"],
      estimatedHours: 8,
    },
    {
      title: "Revise REST APIs",
      module: "Software Engineering",
      description: "Endpoints and HTTP methods.",
      startDate: daysFromToday(-10),
      deadline: daysFromToday(-2),
      priority: "low",
      status: "completed",
      tags: ["api", "revision"],
      estimatedHours: 3,
      actualHours: 3,
      notes: "Completed practice exercises.",
    },
    {
      title: "Database normalisation exercises",
      module: "Databases",
      description: "Complete worksheet 4 (1NF to 3NF).",
      deadline: daysFromToday(-1),
      priority: "medium",
      status: "underway",
      tags: ["sql"],
      estimatedHours: 2,
      actualHours: 1,
      updatedDaysAgo: 8, // shows the "Not touched for 8 days" badge
    },
    {
      title: "Prepare group presentation",
      module: "Professional Practice",
      description: "Slides on ethics in software projects.",
      startDate: daysFromToday(2),
      deadline: daysFromToday(14),
      priority: "medium",
      status: "not-started",
      tags: ["group", "presentation"],
      estimatedHours: 6,
    },
    {
      title: "Read chapter 6: testing",
      module: "Software Engineering",
      description: "Unit and integration testing.",
      deadline: daysFromToday(0),
      priority: "low",
      status: "not-started",
      tags: ["reading"],
      estimatedHours: 1,
    },
    {
      title: "SQL joins quiz",
      module: "Databases",
      description: "Online quiz on GCULearn.",
      deadline: daysFromToday(25),
      priority: "medium",
      status: "not-started",
      tags: ["sql", "quiz"],
      estimatedHours: 1,
      updatedDaysAgo: 10,
    },
  ],
  seconduser: [
    {
      title: "Private task of seconduser",
      module: "Mathematics",
      description: "testuser should never see this task.",
      deadline: daysFromToday(5),
      priority: "high",
      status: "not-started",
      tags: ["private"],
      estimatedHours: 2,
    },
  ],
};

const buildTask = (userId, task) => {
  const now = new Date();
  // Some demo tasks pretend they were last changed a few days ago.
  const updatedAt = task.updatedDaysAgo
    ? new Date(now.getTime() - task.updatedDaysAgo * 24 * 60 * 60 * 1000)
    : now;
  return {
    _id: uuidv4(),
    userId,
    title: task.title,
    module: task.module,
    description: task.description ?? "",
    startDate: task.startDate ?? null,
    deadline: task.deadline,
    priority: task.priority,
    status: task.status,
    tags: task.tags ?? [],
    estimatedHours: task.estimatedHours ?? 0,
    actualHours: task.actualHours ?? 0,
    notes: task.notes ?? "",
    createdAt: updatedAt,
    updatedAt,
  };
};

// Removes and re-creates ONLY the demo users and their tasks.
// Accounts registered by other people are not touched.
export const seedDatabase = async () => {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const username of DEMO_USERS) {
    const old = await userDB.findOne({ username });
    if (old) {
      await taskDB.remove({ userId: old._id }, { multi: true });
      await userDB.remove({ _id: old._id });
    }

    const user = await userDB.insert({
      _id: uuidv4(),
      username,
      password: passwordHash,
      createdAt: new Date(),
    });

    await taskDB.insert(demoTasks[username].map((task) => buildTask(user._id, task)));
    console.log(`Seeded ${demoTasks[username].length} tasks for ${username}`);
  }
};

// Called when the server starts: adds demo data only if the database is empty.
export const ensureSeedData = async () => {
  const users = await userDB.count({});
  if (users === 0) {
    console.log("Empty database - adding demo data...");
    await seedDatabase();
  }
};

// "npm run seed" resets the demo data.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase()
    .then(() => {
      console.log("Seeding complete.");
      console.log(`Demo logins: ${DEMO_USERS.join(", ")} / password: ${DEMO_PASSWORD}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed error:", err);
      process.exit(1);
    });
}
