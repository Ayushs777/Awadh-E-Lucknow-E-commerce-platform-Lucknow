"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  BarChart3,
  ScrollText,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useUser, UserButton } from "@clerk/nextjs";
import { isAdminEmail } from "@/lib/admin-email";

export default function AdminLayoutClerk({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUser();

  if (user && !isAdminEmail(user.primaryEmailAddress?.emailAddress)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 p-8 text-stone-950">
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="mt-2 text-stone-500">You must be the administrator to view this page.</p>
        <Link href="/" className="mt-6 font-medium text-primary hover:underline">
          Return to Store
        </Link>
      </div>
    );
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 lg:flex-row text-stone-950">
      <aside className="fixed bottom-0 left-0 top-0 z-50 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-stone-200 px-6">
          <Link href="/admin" className="text-xl font-bold tracking-tight text-primary">
            Aura Admin
          </Link>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          <AdminNavLink href="/admin" pathname={pathname} icon={LayoutDashboard} label="Dashboard" exact />
          <AdminNavLink href="/admin/categories" pathname={pathname} icon={Package} label="Categories" />
          <AdminNavLink href="/admin/products" pathname={pathname} icon={Package} label="Products" />
          <AdminNavLink href="/admin/inventory" pathname={pathname} icon={Package} label="Inventory" />
          <AdminNavLink href="/admin/orders" pathname={pathname} icon={ShoppingCart} label="Orders" />
          <AdminNavLink href="/admin/users" pathname={pathname} icon={Users} label="Users" />
          <AdminNavLink href="/admin/coupons" pathname={pathname} icon={Settings} label="Coupons" />
          <AdminNavLink href="/admin/support" pathname={pathname} icon={Users} label="Support" />
          <div className="my-4 border-t border-stone-200" />
          <AdminNavLink href="/admin/analytics" pathname={pathname} icon={BarChart3} label="Analytics" />
          <AdminNavLink href="/admin/audit-log" pathname={pathname} icon={ScrollText} label="Audit Log" />
          <AdminNavLink href="/admin/settings" pathname={pathname} icon={Settings} label="Settings" exact />
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <LogOut className="h-5 w-5 text-stone-400" />
            Exit Admin
          </Link>
        </nav>
      </aside>

      <div className="pl-64 w-full min-h-screen flex flex-col">
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-8">
          <div className="text-sm font-medium text-stone-500">
            Welcome back,{" "}
            <span className="font-bold text-stone-900">
              {user?.primaryEmailAddress?.emailAddress}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <UserButton />
          </div>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}

function AdminNavLink({
  href,
  pathname,
  icon: Icon,
  label,
  exact = false,
}: {
  href: string;
  pathname: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  exact?: boolean;
}) {
  const active = exact ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
        active ? "bg-stone-100 text-stone-900" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
      }`}
    >
      <Icon className="h-5 w-5 text-stone-400" />
      {label}
    </Link>
  );
}
