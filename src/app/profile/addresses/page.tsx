import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AddressesClient from "./AddressesClient";

export const metadata = {
  title: "My Addresses | Aura-e-Awadh",
  description: "Manage your saved delivery addresses.",
};

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const email = user.primaryEmailAddress?.emailAddress;
  if (!email) {
    return <div className="p-8 text-center">No email associated with account.</div>;
  }

  return <AddressesClient userEmail={email} />;
}
