"use client";

import { SignIn } from "@clerk/nextjs";

export default function SignInClerk() {
  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center py-16">
      <SignIn path="/sign-in" routing="path" signUpUrl="/sign-up" />
    </div>
  );
}
