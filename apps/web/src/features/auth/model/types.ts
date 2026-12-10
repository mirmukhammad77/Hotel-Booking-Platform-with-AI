export type AuthMode = "login" | "register";

export type LoginInput = { email: string; password: string };
export type RegisterInput = LoginInput & { username: string };
export type AuthValues = RegisterInput & { confirmPassword: string };
export type FieldErrors = Partial<Record<keyof AuthValues, string>>;
export type User = { userId: string; email: string; username: string };
