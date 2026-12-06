# Student Study Planner

Front-End Web Development coursework (2026/27).

This is a web application for students to organise study tasks, keep track of deadlines and manage their study time. The project is based on the starter code provided for the module.

## How to run the project

Node.js 24 LTS and npm are recommended. Use a modern browser such as Google Chrome.

### Option 1 - One terminal

Open a terminal in the main project folder and run:

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

The frontend and backend start together. The backend runs on http://localhost:3000. The database and sample data are created automatically on the first run with an empty database. No additional configuration is needed.

Press Ctrl+C in the terminal to stop the application.

### Option 2 - Two terminals

You can also run the backend and frontend separately, as in the coursework starter project. Open two terminals in the main project folder.

Terminal 1 - Backend:

```bash
cd server
npm install
npm start
```

Leave this terminal running.

Terminal 2 - Frontend:

```bash
cd study-planner-frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser. The backend runs on http://localhost:3000.

To stop the application, press Ctrl+C in each terminal.

## Test accounts

Username: `testuser`  
Password: `password123`

This account already has example tasks. A second account (`seconduser`, password `password123`) can be used to check that each user can only access their own tasks.

You can also register a new account.

## Main features

- Register and log in.
- Create, edit and delete study tasks with a title, module, description, deadline and priority.
- View tasks in a list or calendar.
- Search by keyword and filter by module, tag, deadline or status.
- Change task status to Not started, Underway or Completed.
- Check dates before saving tasks.

## Additional features

- Dashboard with task statistics and a weekly workload chart.
- Board view with drag and drop, and a timeline view.
- Study timer and comparison of planned and recorded study hours.
- Task copying, overdue warnings and an option to undo deletion.
- Dark mode and layouts for different screen sizes.

## Project structure

- `study-planner-frontend/` - React, Vite and Bootstrap. Includes pages, reusable components and shared state using React Context.
- `server/` - Node.js, Express and NeDB. Handles user accounts, authentication, task storage and validation.
- `scripts/` - scripts for running both parts of the project from the main folder.

## Testing

Run these commands from the main project folder:

```bash
npm test
npm run lint
npm run build
```

To reset the demo accounts and their tasks, stop the application and run `npm run seed`.

## Notes

The backend uses JWT for authentication and bcrypt for password hashing. Task requests are checked against the logged-in user's ID.

For local use, the server generates a signing key automatically if `JWT_SECRET` is not set. This means users need to log in again after the server restarts.

The `node_modules` folders and local database files are not included in the repository.
