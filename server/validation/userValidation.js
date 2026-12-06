// Validation rules for registration and login data.

export const validateCredentials = (input) => {
  const errors = {};
  const username = typeof input?.username === "string" ? input.username.trim() : "";
  const password = typeof input?.password === "string" ? input.password : "";

  if (username.length < 3 || username.length > 30) {
    errors.username = "Username must be 3–30 characters.";
  } else if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
    errors.username = "Use only letters, numbers, dots, dashes and underscores.";
  }

  // bcrypt only uses the first 72 bytes of a password, so longer ones are refused.
  // (Letters such as "ą" or emoji use more than one byte.)
  const bytes = new TextEncoder().encode(password).length;
  if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  } else if (bytes > 72) {
    errors.password = "Password is too long (maximum 72 bytes, about 72 simple characters).";
  }

  return { errors, value: { username, password } };
};
