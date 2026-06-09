"use client";

import { useUser } from "@clerk/nextjs";
import CheckoutPageInner from "./CheckoutPageInner";

export default function CheckoutWithClerk() {
  const { user } = useUser();
  return (
    <CheckoutPageInner
      defaultEmail={user?.primaryEmailAddress?.emailAddress || ""}
    />
  );
}
