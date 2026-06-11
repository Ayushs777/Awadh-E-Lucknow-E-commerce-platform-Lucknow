"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, Search, ShoppingBag, User, Package, LayoutDashboard, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useAuth, useUser, UserButton } from "@clerk/nextjs";
import dynamic from "next/dynamic";
import { isAdminEmail } from "@/lib/admin-email";

const SearchOverlay = dynamic(() => import("@/components/SearchOverlay"), {
  ssr: false,
});

const navigation = [
  { name: "Home", href: "/" },
  { name: "Shop All", href: "/shop" },
  { name: "Shirts", href: "/category/shirts" },
  { name: "Kurtas", href: "/category/kurtas" },
  { name: "Trousers", href: "/category/trousers" },
  { name: "Sherwanis", href: "/category/sherwanis" },
  { name: "Contact Us", href: "/contact" },
];

export default function ClerkHeader() {
  const totalItems = useCartStore((state) => state.getTotalItems());
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const isAdmin = isAdminEmail(user?.primaryEmailAddress?.emailAddress);
  const [searchOpen, setSearchOpen] = useState(false);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);


  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="rounded-full p-2 text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 lg:hidden"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/aura-e-awadh-logo.jpeg"
            alt="Aura-e-Awadh logo"
            width={56}
            height={56}
            className="h-12 w-12 rounded-full object-cover ring-1 ring-amber-200 sm:h-14 sm:w-14"
            priority
          />
          <span className="flex flex-col leading-none">
            <span className="text-xl font-bold tracking-wide text-stone-950 sm:text-2xl">
              Aura-e-Awadh
            </span>
            <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.22em] text-amber-700 sm:block">
              Clothing from Lucknow
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-sm font-medium text-stone-600 transition hover:text-rose-700"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
            className="hidden rounded-full p-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-950 sm:inline-flex"
          >
            <Search className="h-5 w-5" />
          </button>
          {!isSignedIn && (
            <Link
              href="/sign-in"
              aria-label="Login"
              className="rounded-full p-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
            >
              <User className="h-5 w-5" />
            </Link>
          )}
          {isSignedIn && (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden text-sm font-semibold text-amber-800 transition hover:text-amber-950 sm:block"
                >
                  Admin Panel
                </Link>
              )}
              <Link
                href="/profile/orders"
                className="hidden text-sm font-medium text-stone-600 transition hover:text-rose-700 sm:block"
              >
                Track Orders
              </Link>
              <UserButton>
                <UserButton.MenuItems>
                  {isAdmin && (
                    <UserButton.Link
                      label="Admin Panel"
                      labelIcon={<LayoutDashboard className="h-4 w-4" />}
                      href="/admin"
                    />
                  )}
                  <UserButton.Link
                    label="My Orders"
                    labelIcon={<Package className="h-4 w-4" />}
                    href="/profile/orders"
                  />
                </UserButton.MenuItems>
              </UserButton>
            </>
          )}
          <Link
            href="/cart"
            aria-label="Cart"
            className="relative rounded-full p-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
          >
            <ShoppingBag className="h-5 w-5" />
            {mounted && totalItems > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-800 px-1 text-[11px] font-bold leading-none text-white">
                {totalItems}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="fixed top-20 left-0 w-full h-[calc(100vh-5rem)] z-40 bg-white lg:hidden">
          <nav className="flex flex-col gap-1 border-t border-stone-100 p-4" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="rounded-md px-4 py-3 text-base font-medium text-stone-700 hover:bg-stone-50 hover:text-rose-700"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <nav className="flex gap-5 overflow-x-auto border-t border-stone-100 px-4 py-3 text-sm font-medium text-stone-600 lg:hidden">
        {navigation.map((item) => (
          <Link key={item.name} href={item.href} className="shrink-0 hover:text-rose-700">
            {item.name}
          </Link>
        ))}
      </nav>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </header>
  );
}
