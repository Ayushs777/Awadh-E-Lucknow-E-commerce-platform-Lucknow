"use client";

import SupportClerk from "./SupportClerk";
import SupportShell from "./SupportShell";

const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

export default function UserSupportPage() {
  return bypassClerk ? <SupportShell /> : <SupportClerk />;
}
