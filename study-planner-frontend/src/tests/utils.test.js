// Unit tests for the pure helper functions (no browser needed). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
const U = "../utils/";
const { filterTasks, sortTasks, matchesDeadline, getModules, getTags, countActiveFilters } = await import(U + "taskFilters.js");
const { getTaskStats, getUpcomingTasks, getModuleProgress, getWeeklyWorkload, HEAVY_WEEK_HOURS, getTimeStats } = await import(U + "stats.js");
const { buildMonthGrid, groupByDeadline, shiftMonth } = await import(U + "calendar.js");
const { daysUntil, deadlineInfo, todayISO, toISODate, isValidISODate } = await import(U + "dates.js");
const { validateTaskForm } = await import(U + "taskValidation.js");
const { EMPTY_TASK, taskToForm, formToTask } = await import(U + "taskFormValues.js");

const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return toISODate(x); };
const tasks = [
  { _id: "1", title: "React hooks", module: "FEWD", description: "useState", tags: ["react"], deadline: d(3), priority: "high", status: "underway", estimatedHours: 5, createdAt: "2026-01-02" },
  { _id: "2", title: "SQL quiz", module: "DB", description: "", tags: ["sql"], deadline: d(-2), priority: "low", status: "not-started", estimatedHours: 1, createdAt: "2026-01-03" },
  { _id: "3", title: "Old report", module: "FEWD", description: "done", tags: [], deadline: d(-5), priority: "medium", status: "completed", estimatedHours: 2, createdAt: "2026-01-01" },
  { _id: "4", title: "Exam", module: "DB", description: "big exam", tags: ["exam"], deadline: d(40), priority: "high", status: "not-started", estimatedHours: 10, createdAt: "2026-01-04" },
];
test("search: multi-word, tags, case", () => {
  assert.deepEqual(filterTasks(tasks, { search: "REACT usestate" }).map(t => t._id), ["1"]);
  assert.deepEqual(filterTasks(tasks, { search: "exam" }).map(t => t._id), ["4"]);
  assert.equal(filterTasks(tasks, { search: "  " }).length, 4);
});
test("combined filters", () => {
  assert.deepEqual(filterTasks(tasks, { module: "DB", priority: "high" }).map(t => t._id), ["4"]);
  assert.deepEqual(filterTasks(tasks, { status: "completed" }).map(t => t._id), ["3"]);
});
test("deadline filters", () => {
  assert.deepEqual(tasks.filter(t => matchesDeadline(t, "overdue")).map(t => t._id), ["2"]); // completed is not overdue
  assert.deepEqual(tasks.filter(t => matchesDeadline(t, "week")).map(t => t._id), ["1"]);
  assert.deepEqual(tasks.filter(t => matchesDeadline(t, "later")).map(t => t._id), ["4"]);
});
test("sorting does not mutate", () => {
  const copy = [...tasks];
  assert.deepEqual(sortTasks(tasks, "deadline").map(t => t._id), ["3", "2", "1", "4"]);
  assert.deepEqual(sortTasks(tasks, "priority").map(t => t._id), ["1", "4", "3", "2"]);
  assert.deepEqual(sortTasks(tasks, "created").map(t => t._id), ["4", "2", "1", "3"]);
  assert.deepEqual(tasks, copy);
});
test("modules + active filters", () => {
  assert.deepEqual(getModules(tasks), ["DB", "FEWD"]);
  assert.equal(countActiveFilters({ search: "a", module: "", status: "x" }), 2);
});
test("stats", () => {
  const s = getTaskStats(tasks);
  assert.equal(s.total, 4); assert.equal(s.completionRate, 25); assert.equal(s.overdueCount, 1);
  assert.equal(s.dueThisWeekCount, 1); assert.equal(s.hoursThisWeek, 5);
  assert.equal(getTaskStats([]).completionRate, 0);
  assert.deepEqual(getUpcomingTasks(tasks).map(t => t._id), ["2", "1", "4"]);
  assert.deepEqual(getModuleProgress(tasks), [{ module: "DB", total: 2, completed: 0, percent: 0 }, { module: "FEWD", total: 2, completed: 1, percent: 50 }]);
});
test("calendar grid", () => {
  const dec = buildMonthGrid(2026, 11); // Dec 2026 starts Tuesday
  assert.equal(dec[0][0].iso, "2026-11-30"); assert.equal(dec[0][1].iso, "2026-12-01");
  assert.ok(dec.every(w => w.length === 7)); assert.equal(dec.at(-1).at(-1).iso, "2027-01-03");
  const feb = buildMonthGrid(2027, 1); // Feb 2027 starts Monday, 28 days -> exactly 4 weeks
  assert.equal(feb.length, 4); assert.equal(feb[0][0].iso, "2027-02-01");
  assert.deepEqual(shiftMonth({ year: 2026, month: 11 }, 1), { year: 2027, month: 0 });
  assert.deepEqual(shiftMonth({ year: 2026, month: 0 }, -1), { year: 2025, month: 11 });
  assert.equal(groupByDeadline(tasks)[d(3)].length, 1);
});
test("dates", () => {
  assert.equal(daysUntil(todayISO()), 0); assert.equal(daysUntil(d(10)), 10);
  assert.equal(deadlineInfo({ deadline: d(-1), status: "underway" }).text, "Overdue by 1 day");
  assert.equal(deadlineInfo({ deadline: d(1), status: "underway" }).text, "Due tomorrow");
  assert.equal(deadlineInfo({ deadline: d(-1), status: "completed" }).text, "Completed");
  assert.ok(!isValidISODate("2026-02-29")); assert.ok(isValidISODate("2028-02-29"));
});
test("form validation + conversion", () => {
  const f = { ...EMPTY_TASK, title: "A", module: "B", deadline: d(2) };
  assert.deepEqual(validateTaskForm(f, { isNew: true }), {});
  assert.ok(validateTaskForm({ ...f, deadline: d(-1) }, { isNew: true }).deadline);
  assert.deepEqual(validateTaskForm({ ...f, deadline: d(-1) }, { isNew: false, originalDeadline: d(-1) }), {});
  assert.ok(validateTaskForm({ ...f, startDate: d(3) }, { isNew: true }).startDate);
  assert.ok(validateTaskForm({ ...f, estimatedHours: "-2" }, { isNew: true }).estimatedHours);
  const back = formToTask(taskToForm(tasks[0]));
  assert.deepEqual(back.tags, ["react"]); assert.equal(back.estimatedHours, 5); assert.equal(back.startDate, null);
});
test("weekly workload", () => {
  // Wednesday 2 Dec 2026 -> week starts Monday 30 Nov
  const list = [
    { deadline: "2026-11-30", status: "underway", estimatedHours: 4 },
    { deadline: "2026-12-06", status: "not-started", estimatedHours: 3 },
    { deadline: "2026-12-06", status: "completed", estimatedHours: 50 }, // completed: ignored
    { deadline: "2026-12-07", status: "not-started", estimatedHours: 12 },
    { deadline: "2026-11-29", status: "not-started", estimatedHours: 9 }, // previous week: ignored
  ];
  const weeks = getWeeklyWorkload(list, 6, "2026-12-02");
  assert.equal(weeks.length, 6);
  assert.deepEqual([weeks[0].from, weeks[0].to, weeks[0].label], ["2026-11-30", "2026-12-06", "This week"]);
  assert.deepEqual([weeks[0].hours, weeks[0].count], [7, 2]);
  assert.deepEqual([weeks[1].hours, weeks[1].count, weeks[1].label], [12, 1, "7 Dec"]);
  assert.ok(weeks[1].hours > HEAVY_WEEK_HOURS);
  assert.equal(weeks[5].to, "2027-01-10");
});
test("tag filter and hide completed", () => {
  assert.deepEqual(filterTasks(tasks, { tag: "sql" }).map(t => t._id), ["2"]);
  assert.deepEqual(filterTasks(tasks, { hideCompleted: "1" }).map(t => t._id), ["1", "2", "4"]);
  assert.deepEqual(filterTasks(tasks, { module: "FEWD", hideCompleted: "1" }).map(t => t._id), ["1"]);
  assert.deepEqual(getTags(tasks), ["exam", "react", "sql"]);
});
test("planned vs actual time", () => {
  const list = [
    { status: "completed", estimatedHours: 4, actualHours: 5 },
    { status: "completed", estimatedHours: 0, actualHours: 2 }, // no plan: not in accuracy
    { status: "underway", estimatedHours: 6, actualHours: 1 },
  ];
  const t = getTimeStats(list);
  assert.deepEqual([t.planned, t.actual, t.donePlanned, t.doneActual, t.accuracy], [10, 8, 4, 5, 125]);
  assert.equal(getTimeStats([]).accuracy, null);
});
test("actual hours validation", () => {
  const f = { ...EMPTY_TASK, title: "A", module: "B", deadline: d(2) };
  assert.ok(validateTaskForm({ ...f, actualHours: "-1" }, { isNew: true }).actualHours);
  assert.equal(formToTask({ ...f, actualHours: "2.5" }).actualHours, 2.5);
});
test("urgency, stale and duration helpers", async () => {
  const { urgencyLevel, isStale, daysSinceUpdate, formatDuration, formatHours } = await import(U + "dates.js");
  assert.equal(urgencyLevel({ deadline: d(-1), status: "underway" }), "overdue");
  assert.equal(urgencyLevel({ deadline: d(0), status: "underway" }), "today");
  assert.equal(urgencyLevel({ deadline: d(3), status: "not-started" }), "soon");
  assert.equal(urgencyLevel({ deadline: d(4), status: "not-started" }), "normal");
  assert.equal(urgencyLevel({ deadline: d(-1), status: "completed" }), "done");
  const now = new Date("2026-12-10T12:00:00Z");
  assert.equal(daysSinceUpdate({ updatedAt: "2026-12-02T12:00:00Z" }, now), 8);
  assert.ok(isStale({ status: "underway", updatedAt: "2026-12-02T12:00:00Z" }, now));
  assert.ok(!isStale({ status: "completed", updatedAt: "2026-12-02T12:00:00Z" }, now));
  assert.ok(!isStale({ status: "underway", updatedAt: "2026-12-05T12:00:00Z" }, now));
  assert.equal(formatDuration(65 * 1000), "1:05");
  assert.equal(formatDuration((3600 + 5 * 60 + 9) * 1000), "1:05:09");
  assert.equal(formatHours(2.33333), 2.33);
});
test("schedule: where you are vs where you should be", async () => {
  const S = await import(U + "schedule.js");
  const today = "2026-12-05";
  // 10-day task, day 5 -> should be 50 %
  const base = { startDate: "2026-12-01", deadline: "2026-12-10", status: "underway", estimatedHours: 10 };
  assert.equal(S.expectedProgress(base, today), 0.5);
  assert.equal(S.scheduleStatus({ ...base, actualHours: 2 }, today), "behind");   // 20 % < 50 % - 10 %
  assert.equal(S.scheduleStatus({ ...base, actualHours: 4.5 }, today), "on-track"); // within tolerance
  assert.equal(S.scheduleStatus({ ...base, startDate: "2026-12-07" }, today), "upcoming");
  assert.equal(S.scheduleStatus({ ...base, status: "completed" }, today), "done");
  assert.equal(S.scheduleStatus({ ...base, deadline: "2026-12-04", startDate: "2026-12-01" }, today), "behind"); // overdue
  assert.equal(S.actualProgress({ status: "underway" }), 0.5); // no planned hours -> status based
  assert.equal(S.taskStart({ deadline: "2026-12-10", createdAt: "2026-12-03T10:00:00Z" }), "2026-12-03");
  const summary = S.getScheduleSummary([{ ...base, actualHours: 2 }, { ...base, status: "completed" }], today);
  assert.deepEqual(summary, { done: 1, upcoming: 0, "on-track": 0, behind: 1 });
});
test("timeline positions", async () => {
  const S = await import(U + "schedule.js");
  assert.equal(S.mondayOf("2026-12-05"), "2026-11-30");
  const w = S.timelineWindow("2026-11-30", 2); // 14 days: 30 Nov – 13 Dec
  assert.deepEqual([w.from, w.to, w.days], ["2026-11-30", "2026-12-13", 14]);
  const p = S.barPosition({ startDate: "2026-12-02", deadline: "2026-12-08" }, w);
  assert.equal(p.left, (2 / 14) * 100); assert.equal(p.width, (7 / 14) * 100);
  const clipped = S.barPosition({ startDate: "2026-11-20", deadline: "2026-12-06" }, w);
  assert.ok(clipped.startsBefore && clipped.left === 0);
  assert.equal(S.barPosition({ startDate: "2026-12-20", deadline: "2026-12-25" }, w), null);
  assert.equal(S.fillPercent(p, 0.5), 50);
  assert.equal(S.dayPosition("2026-12-20", w), null);
});
test("calendar day colour = most urgent task", async () => {
  const { dayLevel } = await import(U + "calendar.js");
  assert.equal(dayLevel([]), null);
  assert.equal(dayLevel([{ deadline: d(-1), status: "completed" }]), "done");
  assert.equal(dayLevel([{ deadline: d(10), status: "not-started" }]), "open");
  assert.equal(dayLevel([{ deadline: d(2), status: "underway" }, { deadline: d(2), status: "completed" }]), "soon");
  assert.equal(dayLevel([{ deadline: d(0), status: "completed" }, { deadline: d(0), status: "underway" }]), "today");
  assert.equal(dayLevel([{ deadline: d(-3), status: "underway" }, { deadline: d(-3), status: "completed" }]), "overdue");
});
test("hour totals are rounded (no 6.1999999 h)", () => {
  const list = [
    { status: "completed", estimatedHours: 0.1, actualHours: 0.1 },
    { status: "completed", estimatedHours: 0.2, actualHours: 0.2 },
    { status: "underway", estimatedHours: 3.3, actualHours: 2.9 },
    { status: "underway", estimatedHours: 2.6, actualHours: 3 },
  ];
  const t = getTimeStats(list);
  assert.equal(t.actual, 6.2);
  assert.equal(t.planned, 6.2);
  assert.equal(t.doneActual, 0.3);
});
