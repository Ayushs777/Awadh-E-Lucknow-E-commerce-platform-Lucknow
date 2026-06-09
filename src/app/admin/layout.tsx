"use client";

import AdminLayoutClerk from "./AdminLayoutClerk";
import AdminLayoutShell from "./AdminLayoutShell";

const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return bypassClerk ? (
    <AdminLayoutShell>{children}</AdminLayoutShell>
  ) : (
    <AdminLayoutClerk>{children}</AdminLayoutClerk>
  );
}
