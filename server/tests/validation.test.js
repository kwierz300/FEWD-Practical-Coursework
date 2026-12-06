// Unit tests for the validation rules. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateTask, isValidDateString } from "../validation/taskValidation.js";
import { validateCredentials } from "../validation/userValidation.js";

const T = "2026-11-28";
const ok = { title: "A", module: "M", deadline: "2026-12-05" };

test("valid dates", () => {
  assert.ok(isValidDateString("2026-02-28"));
  assert.ok(isValidDateString("2028-02-29"));
  assert.ok(!isValidDateString("2026-02-29"));
  assert.ok(!isValidDateString("2026-02-31"));
  assert.ok(!isValidDateString("2026-13-01"));
  assert.ok(!isValidDateString("26-1-1"));
  assert.ok(!isValidDateString("1999-01-01"));
  assert.ok(!isValidDateString(20261201));
});
test("create valid with defaults", () => {
  const { errors, value } = validateTask(ok, null, T);
  assert.deepEqual(errors, {});
  assert.equal(value.priority, "medium"); assert.equal(value.status, "not-started");
  assert.deepEqual(value.tags, []); assert.equal(value.estimatedHours, 0);
});
test("create missing fields", () => {
  const { errors } = validateTask({}, null, T);
  assert.ok(errors.title && errors.module && errors.deadline);
});
test("past deadline on create rejected, today ok", () => {
  assert.ok(validateTask({ ...ok, deadline: "2026-11-27" }, null, T).errors.deadline);
  assert.deepEqual(validateTask({ ...ok, deadline: T }, null, T).errors, {});
});
test("start after deadline rejected", () => {
  assert.ok(validateTask({ ...ok, startDate: "2026-12-06" }, null, T).errors.startDate);
  assert.deepEqual(validateTask({ ...ok, startDate: "2026-12-05" }, null, T).errors, {});
  assert.equal(validateTask({ ...ok, startDate: "" }, null, T).value.startDate, null);
});
test("update keeps unchanged past deadline, rejects changed past one", () => {
  const existing = { ...ok, deadline: "2026-11-01", startDate: null };
  assert.deepEqual(validateTask({ title: "B", deadline: "2026-11-01" }, existing, T).errors, {});
  assert.ok(validateTask({ deadline: "2026-11-02" }, existing, T).errors.deadline);
});
test("update range uses existing values", () => {
  const existing = { ...ok, startDate: "2026-12-01" };
  assert.ok(validateTask({ deadline: "2026-11-30" }, existing, T).errors.startDate);
});
test("update only returns sent fields, ignores unknown", () => {
  const { value } = validateTask({ title: " New ", userId: "hack", _id: "x" }, { ...ok }, T);
  assert.deepEqual(value, { title: "New" });
});
test("bad enums and hours", () => {
  const { errors } = validateTask({ ...ok, priority: "urgent", status: "done", estimatedHours: -1 }, null, T);
  assert.ok(errors.priority && errors.status && errors.estimatedHours);
});
test("tags from comma string", () => {
  assert.deepEqual(validateTask({ ...ok, tags: "React, react ,  sql," }, null, T).value.tags, ["react", "sql"]);
});
test("empty title on update rejected", () => {
  assert.ok(validateTask({ title: "  " }, { ...ok }, T).errors.title);
});
test("credentials", () => {
  assert.deepEqual(validateCredentials({ username: "kamil", password: "secret1" }).errors, {});
  assert.ok(validateCredentials({ username: "ka", password: "secret1" }).errors.username);
  assert.ok(validateCredentials({ username: "ka mil", password: "secret1" }).errors.username);
  assert.ok(validateCredentials({ username: "kamil", password: "123" }).errors.password);
  assert.ok(validateCredentials(undefined).errors.username);
});
test("audit fixes: strict types and bcrypt limit", () => {
  const ok2 = { title: "A", module: "M", deadline: "2026-12-05" };
  assert.ok(validateTask({ ...ok2, estimatedHours: true }, null, T).errors.estimatedHours);
  assert.ok(validateTask({ ...ok2, actualHours: [] }, null, T).errors.actualHours);
  assert.equal(validateTask({ ...ok2, estimatedHours: "2.5" }, null, T).value.estimatedHours, 2.5);
  assert.ok(validateTask({ ...ok2, tags: [{ a: 1 }] }, null, T).errors.tags);
  assert.ok(validateTask({ ...ok2, tags: 5 }, null, T).errors.tags);
  assert.deepEqual(validateTask({ ...ok2, tags: null }, null, T).value.tags, []);
  assert.deepEqual(validateCredentials({ username: "kamil", password: "a".repeat(72) }).errors, {});
  assert.ok(validateCredentials({ username: "kamil", password: "a".repeat(73) }).errors.password);
  assert.ok(validateCredentials({ username: "kamil", password: "ą".repeat(37) }).errors.password); // 74 bytes
});
