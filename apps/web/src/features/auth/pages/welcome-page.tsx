import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/shared/ui/icon";
import { AppLink } from "@/shared/routing/app-link";
import { AuthLayout } from "../components/auth-layout";
import { AuthResult } from "../components/auth-result";
import type { User } from "../model/types";

export function WelcomePage({
  user,
  onLeave,
}: {
  user: User;
  onLeave: () => void;
}) {
  return (
    <AuthLayout>
      <AuthResult
        eyebrow="MAKE YOURSELF AT HOME"
        title={`Hello, ${user.username}.`}
        description="You’ve successfully signed in. Here’s to your next great escape."
      >
        <div className="mt-7 flex flex-wrap items-center gap-2 border-y py-5 text-xs">
          <Icon name="mail" className="size-4 text-muted-foreground" />
          <span className="break-all">{user.email}</span>
          <Badge variant="secondary" className="ml-auto">
            Signed in
          </Badge>
        </div>
        <Button
          className="mt-7 h-12 w-full justify-between"
          render={<AppLink href="/hotels" />}
          nativeButton={false}
        >
          Explore stays <Icon name="arrow" />
        </Button>
        <Button variant="ghost" className="mt-3 w-full" onClick={onLeave}>
          Sign out
        </Button>
      </AuthResult>
    </AuthLayout>
  );
}
