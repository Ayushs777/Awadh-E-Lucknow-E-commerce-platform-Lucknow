import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CreditCard, Plus, Trash2 } from "lucide-react";

export const metadata = {
  title: "Saved Cards | Aura-e-Awadh",
  description: "Manage your saved payment methods.",
};

export default async function PaymentDetailsPage() {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  // Mock data for saved payment details. In a real app, you would fetch this from Stripe or your payment gateway.
  const savedCards = [
    {
      id: "card_1",
      brand: "Visa",
      last4: "4242",
      expMonth: 12,
      expYear: 2028,
      isDefault: true,
    },
    {
      id: "card_2",
      brand: "Mastercard",
      last4: "5555",
      expMonth: 8,
      expYear: 2026,
      isDefault: false,
    }
  ];

  return (
    <div className="max-w-4xl">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
            Saved Payment Methods
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Securely manage your saved cards for faster checkout.
          </p>
        </div>
        <button className="inline-flex items-center justify-center rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow hover:bg-stone-800 transition">
          <Plus className="mr-2 h-4 w-4" /> Add New Card
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {savedCards.map((card) => (
          <div key={card.id} className={`relative overflow-hidden rounded-2xl border p-6 ${card.isDefault ? 'border-amber-900 bg-amber-50/30' : 'border-stone-200 bg-white'}`}>
            {card.isDefault && (
              <span className="absolute top-4 right-4 inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                Default
              </span>
            )}
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-16 items-center justify-center rounded border border-stone-200 bg-stone-50">
                <CreditCard className="h-6 w-6 text-stone-400" />
              </div>
              <div>
                <p className="font-semibold text-stone-900">
                  {card.brand} ending in {card.last4}
                </p>
                <p className="text-sm text-stone-500">
                  Expires {card.expMonth.toString().padStart(2, '0')}/{card.expYear}
                </p>
              </div>
            </div>
            
            <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
              {!card.isDefault ? (
                <button className="text-sm font-medium text-amber-700 hover:text-amber-900">
                  Set as default
                </button>
              ) : (
                <span className="text-sm text-stone-400">Primary payment method</span>
              )}
              <button className="text-stone-400 hover:text-red-500 transition-colors" title="Remove Card">
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 rounded-xl bg-stone-50 p-4 border border-stone-100">
        <p className="text-xs text-stone-500">
          <strong className="font-medium text-stone-700">Note:</strong> For your security, Aura-e-Awadh does not store your full credit card information on our servers. All payment data is securely handled by our PCI-compliant payment partners.
        </p>
      </div>
    </div>
  );
}
