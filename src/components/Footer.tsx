"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { usePathname } from "next/navigation";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Saree", href: "/category/saree" },
  { name: "Indo Western", href: "/category/indo-western" },
  { name: "Suit Set", href: "/category/suit-set" },
  { name: "Co-ord Set", href: "/category/co-ord-set" },
  { name: "Contact Us", href: "/contact" },
];

const policies = [
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Shipping Policy", href: "/shipping-policy" },
  { name: "Return and Refund Policy", href: "/return-policy" },
  { name: "Terms of Service", href: "/terms-of-service" },
];

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:pr-8">
            <div className="flex items-center gap-3">
              <Image
                src="/aura-e-awadh-logo.jpeg"
                alt="Aura-e-Awadh logo"
                width={64}
                height={64}
                className="h-14 w-14 rounded-full object-cover ring-1 ring-amber-200/50"
              />
              <h3 className="text-2xl font-bold tracking-wide">Aura-e-Awadh</h3>
            </div>
            <p className="mt-4 text-sm leading-6 text-stone-300">
              Rooted in heritage, woven with elegance. Premium Lucknow-inspired
              clothing for confident, modern wardrobes.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-rose-200">
              Quick Links
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-stone-300">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-rose-200">
              Store Policies
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-stone-300">
              {policies.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-rose-200">
              Contact Info
            </h4>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-stone-300">
              <li className="flex gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-rose-200" />
                <span>
                  330, Time Trade Center, Vesu Canal Rd, Magob, Surat,
                  Gujarat 395011
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-rose-200" />
                <a href="tel:+917041424387" className="transition hover:text-white">
                  +91 70414 24387
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-rose-200" />
                <a href="mailto:care@auraeawadh.in" className="transition hover:text-white">
                  care@auraeawadh.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-2 border-t border-white/10 pt-6 text-sm text-stone-400 sm:flex-row sm:gap-4">
          <p>&copy; {new Date().getFullYear()} Awadh-E-Lucknow. All rights reserved.</p>
          <span className="hidden sm:inline">|</span>
          <p>Developed with ❤️ by <a href="https://ayush-portfolio-2-0-o72l.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-rose-200 hover:text-white transition">Ayush</a></p>
        </div>
      </div>
    </footer>
  );
}
