"use client";

import { UserProfile } from "@clerk/nextjs";

export default function ManageProfileClerk() {
  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
          Manage Profile
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Update your personal details, email, and security settings.
        </p>
      </div>

      <div className="flex justify-center sm:justify-start">
        <UserProfile
          routing="hash"
          appearance={{
            elements: {
              card: "shadow-none border border-stone-200 rounded-2xl",
              rootBox: "w-full max-w-full",
              navbar: "hidden",
            },
          }}
        />
      </div>
    </div>
  );
}
