import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import connectToDatabase from "@/lib/mongodb";
import { Order } from "@/models/Order";
import OrdersClient from "./OrdersClient";

export const metadata = {
  title: "My Orders | Aura-e-Awadh",
  description: "Track your Aura-e-Awadh orders, download invoices, and manage returns.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function OrdersPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const email = user.primaryEmailAddress?.emailAddress;
  if (!email) {
    return <div className="p-8 text-center">No email associated with account.</div>;
  }

  await connectToDatabase();
  const rawOrders = await Order.find({
    customerEmail: { $regex: new RegExp(`^${email}$`, "i") },
  })
    .sort({ createdAt: -1 })
    .lean();

  const orders = rawOrders.map((order: any) => ({
    ...order,
    _id: order._id.toString(),
    date: order.date?.toISOString?.() || order.date,
    createdAt: order.createdAt?.toISOString?.() || order.createdAt,
  }));

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
          Order History
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Track your orders, download invoices, and manage returns.
        </p>
      </div>
      <OrdersClient orders={orders} />
    </div>
  );
}
