import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextMiddleware } from "next/server";

function isPublicEmbedRuntimeRoute(req: Request) {
  const url = new URL(req.url);

  if (url.pathname === "/api/embed-rules/evaluate") return true;
  if (url.pathname === "/api/embed-analytics" && (req.method === "POST" || req.method === "OPTIONS")) return true;
  if (url.pathname === "/api/embed-heartbeat" && (req.method === "POST" || req.method === "OPTIONS")) return true;
  if (url.pathname === "/api/embed-custom-content") {
    return req.method === "OPTIONS" || (req.method === "GET" && url.searchParams.get("list") !== "true");
  }

  return false;
}

const protect = clerkMiddleware(async (auth) => {
  const { userId } = await auth.protect();
  if (process.env.DEPLOYMENT_ENV === "staging" && (!userId || userId !== process.env.STAGING_ADMIN_ID)) {
    return new NextResponse("This account cannot access staging.", { status: 403 });
  }
}, () => ({
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
}));

// Embedded scripts are public and shouldn't need Clerk to initialize.
// Everything else matched below requires a signed-in administrator.
const middleware: NextMiddleware = (request, event) =>
  isPublicEmbedRuntimeRoute(request) ? NextResponse.next() : protect(request, event);

export default middleware;

export const config = {
  matcher: [
    "/admin(.*)",
    "/api/admin(.*)",
    "/api/embed-analytics(.*)",
    "/api/embed-custom-content(.*)",
    "/api/embed-heartbeat(.*)",
    "/api/embed-report(.*)",
    "/api/embed-rules",
    "/api/embed-rules/preview(.*)",
    "/api/embed-rules/generate-html(.*)",
    "/api/embed-templates(.*)",
  ],
};
