"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Heart, Tag, Star, User, CreditCard, Shield, MapPin } from "lucide-react";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navigation = [
    { name: "My Orders", href: "/profile/orders", icon: Package },
    { name: "Wishlist", href: "/profile/wishlist", icon: Heart },
    { name: "Saved Addresses", href: "/profile/addresses", icon: MapPin },
    { name: "Coupons", href: "/profile/coupons", icon: Tag },
    { name: "My Reviews", href: "/profile/reviews", icon: Star },
    { name: "Customer Support", href: "/profile/support", icon: Shield },
    { name: "Manage Profile", href: "/profile/manage", icon: User },
    { name: "Saved Cards", href: "/profile/payment-details", icon: CreditCard },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="md:w-64 shrink-0">
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? "bg-stone-100 text-amber-900"
                      : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                  }`}
                >
                  <Icon
                    className={`mr-3 h-5 w-5 shrink-0 ${
                      isActive ? "text-amber-900" : "text-stone-400 group-hover:text-stone-500"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
            
            <div className="pt-8 mt-4 border-t border-stone-200">
              <Link
                href="/privacy-policy"
                className="group flex items-center px-3 py-2 text-sm font-medium rounded-md text-stone-600 hover:bg-stone-50 hover:text-stone-900"
              >
                <Shield className="mr-3 h-5 w-5 shrink-0 text-stone-400 group-hover:text-stone-500" />
                <span className="truncate">Privacy Policy</span>
              </Link>
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
