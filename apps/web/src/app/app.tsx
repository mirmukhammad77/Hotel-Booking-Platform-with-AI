import { useEffect, useState, useSyncExternalStore } from "react";
import { AuthPage, WelcomePage } from "@/features/auth";
import type { User } from "@/features/auth";

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function navigate(path: string, replace = false) {
  window.history[replace ? "replaceState" : "pushState"]({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}

export default function App() {
  const path = useSyncExternalStore(subscribe, () => window.location.pathname);
  // Login currently returns a profile, without a cookie or token. Keep it in
  // memory only; never turn localStorage into an authentication mechanism.
  const [user, setUser] = useState<User | null>(null);
  const mode = path === "/register" ? "register" : "login";

  useEffect(() => {
    if (
      !["/login", "/register", "/welcome"].includes(path) ||
      (path === "/welcome" && !user)
    )
      navigate("/login", true);
    document.title =
      path === "/welcome" && user
        ? "Welcome home | Haven"
        : `${mode === "register" ? "Create an account" : "Sign in"} | Haven`;
  }, [path, mode, user]);

  if (path === "/welcome" && user)
    return (
      <WelcomePage
        user={user}
        onLeave={() => {
          setUser(null);
          navigate("/login", true);
        }}
      />
    );
  return (
    <AuthPage
      key={mode}
      mode={mode}
      onLogin={(profile) => {
        setUser(profile);
        navigate("/welcome");
      }}
    />
  );
}
