"use client";

import ClerkHeader from "@/components/ClerkHeader";
import HeaderShell from "@/components/HeaderShell";

const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

export default function Header() {
  return bypassClerk ? <HeaderShell /> : <ClerkHeader />;
}
