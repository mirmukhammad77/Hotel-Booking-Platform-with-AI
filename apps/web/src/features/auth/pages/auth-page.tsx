import { cn } from "@/lib/utils";
import { AuthForm } from "../components/auth-form";
import { AuthLayout } from "../components/auth-layout";
import type { AuthMode, User } from "../model/types";

export function AuthPage({
  mode,
  onLogin,
}: {
  mode: AuthMode;
  onLogin: (user: User) => void;
}) {
  const isRegister = mode === "register";
  const tabClass =
    "rounded-md px-5 py-2.5 text-xs font-medium transition-colors hover:text-foreground";
  return (
    <AuthLayout>
      <nav
        className="mb-9 flex w-fit gap-1 rounded-lg border bg-muted p-1 text-muted-foreground"
        aria-label="Account access"
      >
        <a
          className={cn(
            tabClass,
            !isRegister && "bg-card text-foreground shadow-sm",
          )}
          href="/login"
          aria-current={!isRegister ? "page" : undefined}
        >
          Sign in
        </a>
        <a
          className={cn(
            tabClass,
            isRegister && "bg-card text-foreground shadow-sm",
          )}
          href="/register"
          aria-current={isRegister ? "page" : undefined}
        >
          Create an account
        </a>
      </nav>
      <div className="mb-8">
        <p className="mb-3 text-[9px] font-semibold tracking-[1.8px] text-primary/75">
          {isRegister ? "A WORLD OF POSSIBILITY" : "YOUR NEXT GETAWAY AWAITS"}
        </p>
        <h2 className="font-serif text-[36px] leading-tight tracking-[-1.5px] min-[380px]:text-[43px]">
          {isRegister ? "A good place to start." : "Welcome back."}
        </h2>
        <p className="mt-3 text-xs leading-6 text-muted-foreground">
          {isRegister
            ? "A few details, a world of beautiful stays."
            : "Come on in. Your next chapter is waiting."}
        </p>
      </div>
      <AuthForm key={mode} mode={mode} onLogin={onLogin} />
      <p className="mt-8 text-center text-xs text-muted-foreground">
        {isRegister ? "Already feel at home?" : "New around here?"}{" "}
        <a
          className="ml-1 font-semibold text-primary underline-offset-4 hover:underline"
          href={isRegister ? "/login" : "/register"}
        >
          {isRegister ? "Sign in" : "Create an account"}{" "}
          <span aria-hidden="true">↗</span>
        </a>
      </p>
      <div className="mt-10 flex items-center justify-center gap-3 border-t pt-6 text-[11px] leading-5 text-muted-foreground">
        <span className="text-4xl text-primary/50" aria-hidden="true">
          ✳
        </span>
        <p>
          A change of scenery.
          <br />
          <span className="text-primary">A whole new perspective.</span>
        </p>
      </div>
    </AuthLayout>
  );
}
