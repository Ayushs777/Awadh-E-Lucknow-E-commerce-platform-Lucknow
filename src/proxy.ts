import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { shouldBypassClerk } from "@/lib/qa-mode";

const isProtectedRoute = createRouteMatcher([
  "/admin(.*)",
  "/checkout(.*)",
  "/profile/orders(.*)",
  "/profile/wishlist(.*)",
  "/profile/addresses(.*)",
  "/profile/reviews(.*)",
  "/profile/payment-details(.*)",
  "/profile/manage(.*)",
  "/profile/support(.*)",
]);

const clerkHandler = clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (shouldBypassClerk()) {
    return NextResponse.next();
  }
  return clerkHandler(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
