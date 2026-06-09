"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "react-hot-toast";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

  if (bypassClerk) {
    return (
      <>
        {children}
        <Toaster position="top-center" />
      </>
    );
  }

  return (
    <ClerkProvider>
      {children}
      <Toaster position="top-center" />
    </ClerkProvider>
  );
}
