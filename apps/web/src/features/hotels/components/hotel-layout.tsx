import type { ReactNode } from "react";
import { ArrowUpRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/shared/ui/brand";
import { AppLink } from "@/shared/routing/app-link";

export function HotelLayout({
  children,
  viewer,
  onSignOut,
}: {
  children: ReactNode;
  viewer: { username: string } | null;
  onSignOut: () => void;
}) {
  return (
    <div className="min-h-svh">
      <header className="border-b bg-background/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="text-primary">
            <Brand />
          </div>
          <nav
            aria-label="Main navigation"
            className="flex flex-wrap items-center gap-3 text-xs sm:gap-6"
          >
            <AppLink
              className="font-medium text-primary hover:underline"
              href="/hotels"
            >
              Explore stays
            </AppLink>
            <AppLink
              className="hidden text-muted-foreground hover:text-primary sm:inline-flex"
              href="/hotels/new"
            >
              List your property <ArrowUpRight className="ml-1 size-3.5" />
            </AppLink>
            {viewer ? (
              <>
                <AppLink
                  href="/welcome"
                  className="max-w-32 truncate font-medium"
                >
                  {viewer.username}
                </AppLink>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onSignOut}
                  aria-label="Sign out"
                >
                  <LogOut className="size-4" />
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                render={<AppLink href="/login" />}
                nativeButton={false}
              >
                Sign in
              </Button>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        {children}
      </main>
      <footer className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t px-5 py-7 text-xs text-muted-foreground sm:px-8">
        <span>© {new Date().getFullYear()} Haven. A good place to be.</span>
        <AppLink className="hover:text-primary" href="/hotels/new">
          Share your corner of the world ↗
        </AppLink>
      </footer>
    </div>
  );
}
