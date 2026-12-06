// All communication with the back end goes through this file.
// Components never call fetch() directly.

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export class ApiError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.status = status;
    this.details = details; // field -> message, from server validation
  }
}

// AuthContext registers a function here, so an expired token logs the user out.
let onUnauthorized = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

const request = async (path, { method = "GET", body, token, signal, keepalive } = {}) => {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
      keepalive, // lets a request finish even while the page is closing
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Cannot reach the server. Please check that the API is running.", 0);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(
      data.error || `Request failed (${response.status}).`,
      response.status,
      data.details
    );
  }
  return data;
};

// Users
export const loginUser = (credentials) =>
  request("/users/login", { method: "POST", body: credentials });

export const registerUser = (credentials) =>
  request("/users/register", { method: "POST", body: credentials });

// Tasks
export const getTasks = (token, signal) => request("/tasks", { token, signal });

export const createTask = (token, task) =>
  request("/tasks", { method: "POST", body: task, token });

export const updateTask = (token, id, task) =>
  request(`/tasks/${id}`, { method: "PUT", body: task, token });

export const updateTaskStatus = (token, id, status) =>
  request(`/tasks/${id}/status`, { method: "PATCH", body: { status }, token });

export const deleteTask = (token, id, { keepalive = false } = {}) =>
  request(`/tasks/${id}`, { method: "DELETE", token, keepalive });
