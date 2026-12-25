import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextMiddleware } from "next/server";
import { isConfiguredAdmin } from "@/lib/admin/auth";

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
  if (!isConfiguredAdmin(userId)) {
    return new NextResponse("This account cannot access the admin dashboard.", {
      status: 403,
      headers: { "Cache-Control": "private, no-store" },
    });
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
    // Only the page. The credit script and logo under /embed/ stay public.
    "/embed",
    "/signatures(.*)",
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
