import { ApiError, postJson } from "@/shared/api/http";
import type { LoginInput, RegisterInput, User } from "../model/types";

const baseUrl = import.meta.env.VITE_API_BASE_URL || "/api";

export async function login(
  input: LoginInput,
  signal?: AbortSignal,
): Promise<User> {
  const data = await postJson(baseUrl, "/auth/login", input, signal);
  if (
    !data ||
    typeof data !== "object" ||
    !("userId" in data) ||
    typeof data.userId !== "string" ||
    !("email" in data) ||
    typeof data.email !== "string" ||
    !("username" in data) ||
    typeof data.username !== "string"
  ) {
    throw new ApiError(
      "The server returned an unexpected response. Please try again.",
      502,
    );
  }
  return { userId: data.userId, email: data.email, username: data.username };
}

export async function register(
  input: RegisterInput,
  signal?: AbortSignal,
): Promise<void> {
  // Registration currently returns a database record. Deliberately discard it:
  // it can include a password hash and is not an authenticated session.
  await postJson(baseUrl, "/auth/register", input, signal);
}
