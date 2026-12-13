import { auth } from "@/lib/auth/server";

// Signed-out visitors to any page except the home page are sent to sign-in.
// Server Actions still check the session themselves (lib/auth).
export default auth.middleware({
  loginUrl: "/auth/sign-in",
  publicRoutes: ["/"],
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
