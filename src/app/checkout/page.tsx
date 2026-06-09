"use client";

import CheckoutWithClerk from "./CheckoutWithClerk";
import CheckoutPageInner from "./CheckoutPageInner";

const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

export default function CheckoutPage() {
  if (!bypassClerk) {
    return <CheckoutWithClerk />;
  }

  return <CheckoutPageInner defaultEmail="" />;
}
