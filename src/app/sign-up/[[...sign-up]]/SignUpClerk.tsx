"use client";

import { SignUp } from "@clerk/nextjs";

export default function SignUpClerk() {
  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center py-16">
      <SignUp path="/sign-up" routing="path" signInUrl="/sign-in" />
    </div>
  );
}
