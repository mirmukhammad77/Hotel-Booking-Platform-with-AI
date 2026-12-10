import { useEffect, useState } from "react";
import { AuthPage, WelcomePage } from "@/features/auth";
import type { User } from "@/features/auth";
import {
  CatalogPage,
  CreateHotelPage,
  CreateRoomPage,
  HotelLayout,
  HotelPage,
} from "@/features/hotels";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/shared/routing/app-link";
import { navigate, useLocation } from "@/shared/routing/navigation";

export default function App() {
  const location = useLocation();
  const url = new URL(location, window.location.origin);
  const path = url.pathname;
  const search = url.search;
  // The API still returns a profile without a session token or cookie.
  const [user, setUser] = useState<User | null>(null);
  const roomMatch = /^\/hotels\/([^/]+)\/room-types\/new\/?$/.exec(path);
  const hotelMatch = /^\/hotels\/([^/]+)\/?$/.exec(path);
  const auth = path === "/login" || path === "/register";
  const mode = path === "/register" ? "register" : "login";

  useEffect(() => {
    if (path === "/") navigate("/hotels", true);
    if (path === "/welcome" && !user) navigate("/login", true);
    const title = auth
      ? mode === "register"
        ? "Create an account"
        : "Sign in"
      : path === "/hotels/new"
        ? "List your property"
        : path.includes("/room-types/new")
          ? "Add a room type"
          : path === "/welcome"
            ? "Welcome home"
            : "Explore stays";
    document.title = title + " | Haven";
  }, [path, auth, mode, user]);

  if (auth || (path === "/welcome" && !user))
    return (
      <AuthPage
        key={mode}
        mode={mode}
        onLogin={(profile) => {
          setUser(profile);
          navigate("/hotels");
        }}
      />
    );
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

  const content =
    path === "/hotels" || path === "/" ? (
      <CatalogPage search={search} />
    ) : path === "/hotels/new" ? (
      <CreateHotelPage ownerId={user?.userId} />
    ) : roomMatch ? (
      <CreateRoomPage key={roomMatch[1]} hotelId={roomMatch[1]} />
    ) : hotelMatch ? (
      <HotelPage key={hotelMatch[1]} id={hotelMatch[1]} search={search} />
    ) : (
      <div className="py-20 text-center">
        <p className="mb-4 text-xs tracking-widest text-muted-foreground">
          404 · A LITTLE OFF THE BEATEN PATH
        </p>
        <h1 className="font-serif text-4xl">Let’s find your way back.</h1>
        <Button
          className="mt-7"
          render={<AppLink href="/hotels" />}
          nativeButton={false}
        >
          Explore stays
        </Button>
      </div>
    );

  return (
    <HotelLayout
      viewer={user}
      onSignOut={() => {
        setUser(null);
        navigate("/login");
      }}
    >
      {content}
    </HotelLayout>
  );
}
