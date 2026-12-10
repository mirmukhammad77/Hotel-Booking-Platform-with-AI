import type { AuthMode, AuthValues, FieldErrors } from "./types.ts";

export function validateAuth(mode: AuthMode, values: AuthValues): FieldErrors {
  const errors: FieldErrors = {};
  const email = values.email.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address.";
  else if (email.length > 255) errors.email = "Use 255 characters or fewer.";
  if (values.password.length < 6)
    errors.password = "Use at least 6 characters.";
  else if (values.password.length > 128)
    errors.password = "Use 128 characters or fewer.";

  if (mode === "register") {
    const username = values.username.trim();
    if (username.length < 2)
      errors.username = "Use at least 2 characters for your name.";
    else if (username.length > 50)
      errors.username = "Use 50 characters or fewer.";
    if (values.password !== values.confirmPassword)
      errors.confirmPassword = "Your passwords don’t match.";
  }
  return errors;
}
