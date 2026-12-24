import { AuthProvider } from "@/components/auth-provider";

export const metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function SignInLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
