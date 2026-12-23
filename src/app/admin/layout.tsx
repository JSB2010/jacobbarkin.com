import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Toaster } from "@/components/ui/toaster";
import { getAdminAuth } from "@/lib/admin/auth";
import { AuthProvider } from "@/components/auth-provider";
import { StagingContext } from "@/components/admin/staging-context";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Admin dashboard for managing contact form submissions",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await getAdminAuth();

  if (admin.status === 401) redirect("/sign-in");
  if (!admin.isAdmin) notFound();

  return (
    <AuthProvider>
      <StagingContext value={process.env.DEPLOYMENT_ENV === "staging"}>
        <div className="container">{children}</div>
      </StagingContext>
      <Toaster />
    </AuthProvider>
  );
}
