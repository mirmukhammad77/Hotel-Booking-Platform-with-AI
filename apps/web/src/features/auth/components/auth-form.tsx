import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ApiError } from "@/shared/api/http";
import { FormField } from "@/shared/ui/form-field";
import { Icon } from "@/shared/ui/icon";
import { login, register } from "../api/auth-api";
import { AuthResult } from "./auth-result";
import { validateAuth } from "../model/validation";
import type { AuthMode, AuthValues, FieldErrors, User } from "../model/types";

export function AuthForm({
  mode,
  onLogin,
}: {
  mode: AuthMode;
  onLogin: (user: User) => void;
}) {
  const isRegister = mode === "register";
  const [values, setValues] = useState<AuthValues>({
    email: "",
    password: "",
    username: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [registered, setRegistered] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const errorMessage = useRef<HTMLDivElement>(null);
  const successMessage = useRef<HTMLDivElement>(null);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (serverError) errorMessage.current?.focus();
  }, [serverError]);
  useEffect(() => {
    if (registered) successMessage.current?.focus();
  }, [registered]);

  function change(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
      ...(name === "password" ? { confirmPassword: undefined } : {}),
    }));
    setServerError("");
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (controller.current) return;
    const nextErrors = validateAuth(mode, values);
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length) {
      const field = form.current?.elements.namedItem(
        Object.keys(nextErrors)[0],
      );
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    const request = new AbortController();
    controller.current = request;
    setPending(true);
    const timeout = window.setTimeout(() => request.abort("timeout"), 15000);
    try {
      const credentials = {
        email: values.email.trim(),
        password: values.password,
      };
      if (isRegister) {
        await register(
          { ...credentials, username: values.username.trim() },
          request.signal,
        );
        setRegistered(true);
        setValues({
          email: "",
          password: "",
          username: "",
          confirmPassword: "",
        });
      } else {
        const user = await login(credentials, request.signal);
        setValues({
          email: "",
          password: "",
          username: "",
          confirmPassword: "",
        });
        onLogin(user);
      }
    } catch (error) {
      if (request.signal.aborted) {
        if (request.signal.reason === "timeout")
          setServerError(
            "This is taking longer than expected. Please try again.",
          );
        return;
      }
      setServerError(
        error instanceof ApiError
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      window.clearTimeout(timeout);
      controller.current = null;
      if (!request.signal.aborted || request.signal.reason === "timeout")
        setPending(false);
    }
  }

  if (registered)
    return (
      <div
        className="outline-none"
        ref={successMessage}
        tabIndex={-1}
        role="status"
      >
        <AuthResult
          eyebrow="YOUR NEXT CHAPTER STARTS HERE"
          title="You’re on the list."
          description="Your Haven account is ready. Sign in to make yourself at home."
        >
          <Button
            className="mt-7 h-12 w-full justify-between"
            render={<a href="/login" />}
            nativeButton={false}
          >
            Continue to sign in <Icon name="arrow" />
          </Button>
        </AuthResult>
      </div>
    );

  return (
    <form ref={form} onSubmit={submit} noValidate aria-busy={pending}>
      {serverError && (
        <Alert
          variant="destructive"
          className="mb-5 bg-destructive/5"
          ref={errorMessage}
          tabIndex={-1}
        >
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      <fieldset
        disabled={pending}
        className="m-0 min-w-0 border-0 p-0 disabled:opacity-70"
      >
        {isRegister && (
          <FormField
            id="username"
            name="username"
            label="Your name"
            placeholder="Alex Morgan"
            value={values.username}
            onChange={change}
            autoComplete="nickname"
            required
            minLength={2}
            maxLength={50}
            error={errors.username}
            icon={<Icon name="user" />}
          />
        )}
        <FormField
          id="email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={change}
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={255}
          error={errors.email}
          icon={<Icon name="mail" />}
        />
        <FormField
          id="password"
          name="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder={isRegister ? "Create a password" : "Enter your password"}
          value={values.password}
          onChange={change}
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          minLength={6}
          maxLength={128}
          error={errors.password}
          hint={
            isRegister
              ? "At least 6 characters. A little mystery is a good thing."
              : undefined
          }
          icon={<Icon name="lock" />}
          action={
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} />
            </Button>
          }
        />
        {isRegister && (
          <FormField
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            type={showPassword ? "text" : "password"}
            placeholder="One more time"
            value={values.confirmPassword}
            onChange={change}
            autoComplete="new-password"
            required
            maxLength={128}
            error={errors.confirmPassword}
            icon={<Icon name="lock" />}
          />
        )}
        <Button
          type="submit"
          className="mt-1 h-12 w-full justify-between"
          disabled={pending}
        >
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              {isRegister ? "Creating your account…" : "Signing you in…"}
            </>
          ) : (
            <>
              {isRegister ? "Create your account" : "Sign in"}
              <Icon name="arrow" />
            </>
          )}
        </Button>
      </fieldset>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
        <Icon name="lock" className="size-3" />
        Your next great stay starts with you.
      </p>
    </form>
  );
}
