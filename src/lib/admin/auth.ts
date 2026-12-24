import { auth } from "@clerk/nextjs/server";

export type AdminAuthResult =
  | { userId: string; isAdmin: true; status: null }
  | { userId: null; isAdmin: false; status: 401 | 403 };

// Both middleware and the server-side data handlers check the verified Clerk
// identity. Never fall back to another environment's administrator.
export function isConfiguredAdmin(userId: string | null | undefined): boolean {
  if (!userId) return false;
  switch (process.env.DEPLOYMENT_ENV) {
    case "staging":
      return userId === process.env.STAGING_ADMIN_ID;
    case undefined: // Compatibility for older deployments without an explicit mode.
    case "production":
      return userId === process.env.ADMIN_USER_ID;
    default:
      return false;
  }
}

export async function getAdminAuth(): Promise<AdminAuthResult> {
  const { userId } = await auth();

  if (!userId) return { userId: null, isAdmin: false, status: 401 };
  if (!isConfiguredAdmin(userId)) return { userId: null, isAdmin: false, status: 403 };

  return { userId, isAdmin: true, status: null };
}

export async function requireAdmin() {
  const admin = await getAdminAuth();
  return admin.isAdmin ? admin.userId : null;
}
