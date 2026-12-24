import { ClerkProvider } from "@clerk/nextjs";

// Only the sign-in and admin routes use Clerk. Public reading pages need no auth scripts.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const key = process.env.CLERK_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!key?.startsWith("pk_") || key === "pk_test_your_publishable_key") return children;
  return <ClerkProvider publishableKey={key}>{children}</ClerkProvider>;
}
