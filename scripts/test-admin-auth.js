const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const root = process.cwd();
const adminShellPath = join(root, "src/components/admin/admin-shell.tsx");
const adminAuthPath = join(root, "src/lib/admin/auth.ts");
const adminLayoutPath = join(root, "src/app/admin/layout.tsx");
const accountPagePath = join(root, "src/app/admin/account/[[...account]]/page.tsx");
const packageJsonPath = join(root, "package.json");
const nextConfigPath = join(root, "next.config.mjs");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

assert(existsSync(adminShellPath), "Admin shell component is missing");
assert(existsSync(adminAuthPath), "Admin auth helper is missing");
assert(existsSync(adminLayoutPath), "Admin layout is missing");
assert(!existsSync(accountPagePath), "Embedded admin account page should be removed");

const adminShell = readFileSync(adminShellPath, "utf8");
const adminAuth = readFileSync(adminAuthPath, "utf8");
const adminLayout = readFileSync(adminLayoutPath, "utf8");
const packageJson = readFileSync(packageJsonPath, "utf8");
const nextConfig = readFileSync(nextConfigPath, "utf8");
const portal = new URL(adminShell.match(/ACCOUNT_PORTAL_USER_URL\s*=\s*"([^"]+)"/)[1]);
const policy = nextConfig.match(/"(default-src [^"]+)"/)[1].split(";").map(rule => rule.trim().split(/\s+/));
const scriptDirective = policy.find(([directive]) => directive === "script-src");
assert(scriptDirective, "CSP is missing its script-src directive");
const scriptSources = new Set(scriptDirective.slice(1));

assert(
  !adminShell.includes('href: "/admin/account"') && !adminShell.includes('userProfileUrl="/admin/account"'),
  "Admin shell must not link to the removed embedded account page"
);
assert(
  portal.origin === "https://accounts.jacobbarkin.com" && portal.pathname === "/user" &&
    portal.searchParams.get("redirect_url") === "https://jacobbarkin.com/admin/dashboard",
  "Admin shell must link account management to Clerk Account Portal with a redirect URL"
);
assert(adminShell.includes("UserButton"), "Admin account chip must use Clerk's UserButton");
assert(adminShell.includes("showName"), "Clerk UserButton should show the signed-in user's name");
assert(adminShell.includes('userProfileMode: "navigation"') && adminShell.includes('userProfileMode: "modal"'),
  "Production should use its account portal and staging should stay on its own host");
assert(!adminShell.includes("SignOutButton"), "Admin shell should not render a duplicate sign-out button");
assert(!adminShell.includes("useClerk"), "Admin shell should not keep custom useClerk sign-out wiring");
assert(!adminShell.includes("useUser"), "Admin shell should not duplicate Clerk's account chip state");
assert(!adminShell.includes("UserRound"), "Admin shell should not render a custom account chip icon");
assert(!adminAuth.includes("ADMIN_EMAIL"), "Admin auth helper must not depend on ADMIN_EMAIL");
assert(!adminAuth.includes("currentUser"), "Admin auth should use the verified session ID without fetching a user profile");
assert(adminLayout.includes("getAdminAuth") && adminLayout.includes("!admin.isAdmin"), "Admin layout must check administrator authorization");
assert(packageJson.includes("test:admin-auth"), "Package scripts must expose the admin auth regression check");
assert(!packageJson.includes("test:admin-account-access"), "Old embedded account regression script should be removed");
assert(scriptSources.has("https://clerk.jacobbarkin.com"), "CSP must allow the production Clerk FAPI domain");
assert(scriptSources.has("https://challenges.cloudflare.com"), "CSP must allow Clerk bot-protection challenges");

console.log("Admin auth, account portal, and sign-out wiring look correct.");
