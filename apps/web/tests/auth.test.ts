import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAuth } from "../src/features/auth/model/validation.ts";
import { ApiError, postJson } from "../src/shared/api/http.ts";

const valid = {
  email: "alex@example.com",
  password: "secret123",
  username: "Alex",
  confirmPassword: "secret123",
};

test("login validates only login fields and permits exact password boundaries", () => {
  assert.deepEqual(
    validateAuth("login", {
      ...valid,
      username: "",
      confirmPassword: "",
      password: "a".repeat(6),
    }),
    {},
  );
  assert.deepEqual(
    validateAuth("login", { ...valid, password: "a".repeat(128) }),
    {},
  );
  assert.ok(
    validateAuth("login", { ...valid, password: "a".repeat(129) }).password,
  );
  assert.ok(validateAuth("login", { ...valid, password: "short" }).password);
});

test("registration rejects blank names and mismatched confirmation", () => {
  const errors = validateAuth("register", {
    ...valid,
    username: "   ",
    confirmPassword: "different",
  });
  assert.ok(errors.username);
  assert.ok(errors.confirmPassword);
  assert.deepEqual(validateAuth("register", valid), {});
  assert.ok(
    validateAuth("register", { ...valid, username: "x".repeat(51) }).username,
  );
  assert.deepEqual(
    validateAuth("register", { ...valid, username: "x".repeat(50) }),
    {},
  );
});

test("email validation accepts trimming and enforces server length limit", () => {
  assert.deepEqual(
    validateAuth("login", { ...valid, email: "  alex@example.com  " }),
    {},
  );
  assert.ok(validateAuth("login", { ...valid, email: "not-an-email" }).email);
  assert.ok(
    validateAuth("login", { ...valid, email: `${"a".repeat(250)}@x.com` })
      .email,
  );
});

test("HTTP transport serializes JSON, normalizes errors, and preserves aborts", async (context) => {
  const mock = context.mock.method(globalThis, "fetch");
  mock.mock.mockImplementationOnce(async (input, options) => {
    assert.equal(input, "/api/auth/login");
    assert.equal(options?.method, "POST");
    assert.equal(
      options?.body,
      JSON.stringify({ email: valid.email, password: "  secret  " }),
    );
    assert.equal(
      new Headers(options?.headers).get("Content-Type"),
      "application/json",
    );
    return Response.json({ ok: true });
  });
  assert.deepEqual(
    await postJson("/api/", "/auth/login", {
      email: valid.email,
      password: "  secret  ",
    }),
    { ok: true },
  );

  mock.mock.mockImplementationOnce(async () =>
    Response.json({ message: "Email already exists" }, { status: 409 }),
  );
  await assert.rejects(
    postJson("/api", "/auth/register", {}),
    (error) =>
      error instanceof ApiError &&
      error.status === 409 &&
      error.message === "Email already exists",
  );

  mock.mock.mockImplementationOnce(async () =>
    Response.json(
      { message: ["email must be an email", "password is too short"] },
      { status: 400 },
    ),
  );
  await assert.rejects(
    postJson("/api", "/auth/register", {}),
    /email must be an email password is too short/,
  );

  mock.mock.mockImplementationOnce(
    async () => new Response("internal stack trace", { status: 500 }),
  );
  await assert.rejects(
    postJson("/api", "/auth/login", {}),
    (error) =>
      error instanceof ApiError &&
      error.status === 500 &&
      !error.message.includes("stack trace"),
  );

  mock.mock.mockImplementationOnce(async () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(
    postJson("/api", "/auth/login", {}),
    (error) => error instanceof ApiError && error.status === 0,
  );

  const controller = new AbortController();
  const abort = new DOMException("Aborted", "AbortError");
  controller.abort();
  mock.mock.mockImplementationOnce(async () => {
    throw abort;
  });
  await assert.rejects(
    postJson("/api", "/auth/login", {}, controller.signal),
    (error) => error === abort,
  );
});
