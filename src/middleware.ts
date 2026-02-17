import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/login(.*)",
  "/api/health(.*)",
  "/api/webhook/whatsapp(.*)",
]);

function getRole(sessionClaims: any): string | undefined {
  return (
    sessionClaims?.metadata?.role ??
    sessionClaims?.publicMetadata?.role ??
    sessionClaims?.unsafeMetadata?.role
  );
}

export default clerkMiddleware(async (auth, req) => {
  // Allow the app to run even before Clerk keys are configured.
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const sk = process.env.CLERK_SECRET_KEY;
  const clerkEnabled = Boolean(pk && sk && !pk.includes("pk_...") && !sk.includes("sk_..."));
  if (!clerkEnabled) return NextResponse.next();

  if (isPublicRoute(req)) return NextResponse.next();

  const { userId, sessionClaims } = await auth();
  if (!userId) return (await auth()).redirectToSignIn({ returnBackUrl: req.url });

  const role = getRole(sessionClaims);

  const pathname = req.nextUrl.pathname;
  if (pathname.startsWith("/api/doctors") || pathname.startsWith("/api/schedule")) {
    if (req.method !== "GET" && role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  if (pathname.startsWith("/admin/doctors") && role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)"],
};

