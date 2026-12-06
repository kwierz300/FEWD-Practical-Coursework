// Express 4 does not catch errors thrown in async route handlers.
// This wrapper passes them to the error handler in app.js,
// so one bad request can no longer crash the whole server.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
