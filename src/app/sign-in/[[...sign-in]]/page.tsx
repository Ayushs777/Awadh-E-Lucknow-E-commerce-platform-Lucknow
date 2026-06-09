import SignInClerk from "./SignInClerk";

export const dynamic = "force-dynamic";

const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

export default function Page() {
  if (bypassClerk) {
    return (
      <div className="flex min-h-[calc(100vh-80px)] items-center justify-center py-16">
        <div className="max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-stone-950">Sign In</h1>
          <p className="mt-3 text-sm text-stone-600">
            Authentication is disabled in QA bypass mode. Configure valid Clerk keys for production sign-in.
          </p>
        </div>
      </div>
    );
  }

  return <SignInClerk />;
}
