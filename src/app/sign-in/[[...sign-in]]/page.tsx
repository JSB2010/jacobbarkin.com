"use client";

import { SignIn } from "@clerk/nextjs";
import { Shield } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-[var(--wash)] py-12 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Shield className="mx-auto size-8 text-[var(--green)] mb-4" aria-hidden />
          <h1 className="text-3xl font-bold tracking-tight">Admin sign in</h1>
          <p className="text-[var(--muted-ink)] mt-2">Authorized administrators only</p>
        </div>

        {/* Clerk Sign In */}
        <SignIn
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "bg-card border border-border shadow-xl rounded-xl w-full",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
              socialButtonsBlockButton: "border border-border hover:bg-muted",
              formButtonPrimary: "bg-primary hover:bg-primary/90",
              footerAction: "hidden",
              footer: "hidden",
              formFieldInput: "bg-background border-border",
              dividerLine: "bg-border",
              dividerText: "text-muted-foreground",
              identityPreviewText: "text-foreground",
              identityPreviewEditButton: "text-primary hover:text-primary/80",
            },
            variables: {
              colorPrimary: "var(--action)",
              colorForeground: "var(--ink)",
              colorMutedForeground: "var(--subtle)",
              colorBackground: "var(--background)",
              colorInput: "var(--background)",
              colorInputForeground: "var(--ink)",
              borderRadius: "0.75rem",
            },
          }}
          fallbackRedirectUrl="/admin/dashboard"
        />
      </div>
    </div>
  );
}

