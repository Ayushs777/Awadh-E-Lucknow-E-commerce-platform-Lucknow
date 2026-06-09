import ManageProfileClerk from "./ManageProfileClerk";

export const metadata = {
  title: "Manage Profile | Aura-e-Awadh",
  description: "Update your personal information.",
};

export const dynamic = "force-dynamic";

const bypassClerk = process.env.NEXT_PUBLIC_QA_BYPASS_CLERK === "true";

export default function ManageProfilePage() {
  if (bypassClerk) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
          Manage Profile
        </h1>
        <p className="mt-4 text-sm text-stone-600">
          Profile management requires Clerk authentication. Configure valid Clerk keys for production.
        </p>
      </div>
    );
  }

  return <ManageProfileClerk />;
}
