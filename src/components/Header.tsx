"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/NavigationLink";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useScrollMetrics } from "@/hooks/useReveal";

const NAV_LINKS = [
  { label: "Work", href: "#work", isRoute: false },
  { label: "Capabilities", href: "#capabilities", isRoute: false },
  { label: "Process", href: "#process", isRoute: false },
  { label: "About", href: "#about", isRoute: false },
  { label: "FAQ", href: "#faq", isRoute: false },
  { label: "Vacancies", href: "/careers", isRoute: true },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { progress, scrolled } = useScrollMetrics();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const resolveHref = (href: string, isRoute: boolean) => {
    if (isRoute) return href;
    return isHome ? href : `/${href}`;
  };

  const handleHashClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (!isHome) return;
    e.preventDefault();
    if (href === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const headerClass = scrolled || !isHome
    ? "bg-[#FBFBFD]/88 backdrop-blur-xl border-b border-slate-900/8 shadow-[0_1px_16px_rgba(11,16,26,0.04)]"
    : "bg-transparent border-b border-transparent";

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerClass}`}>
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none">
          <div
            className="h-full bg-[#2563EB] origin-left transition-transform duration-100 ease-out"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>

        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 h-[70px] flex items-center justify-between gap-6 lg:gap-8">
          <Link
            href={isHome ? "#top" : "/"}
            onClick={(e) => handleHashClick(e, "#top")}
            className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-[#0B101A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm no-underline"
          >
            DORVANTECH.
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 lg:gap-7">
            {NAV_LINKS.map((link) => {
              const active = link.isRoute && pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={resolveHref(link.href, link.isRoute)}
                  onClick={link.isRoute ? () => setMobileOpen(false) : (e) => handleHashClick(e, link.href)}
                  className={`relative py-1 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 group no-underline rounded-sm ${
                    active ? "text-[#0B101A]" : "text-[#334155] hover:text-[#0B101A]"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#0B101A] transition-transform duration-200 origin-left ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={isHome ? "#contact" : "/#contact"}
              onClick={(e) => handleHashClick(e, "#contact")}
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium tracking-[-0.01em] hover:bg-[#1E293B] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 no-underline"
            >
              <span>Start a project</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-900/12 bg-white/80 text-[#0B101A] hover:bg-white transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#FBFBFD]/98 backdrop-blur-2xl border-t border-slate-900/8 px-5 py-5 shadow-xl animate-panel-enter">
            <nav aria-label="Mobile" className="flex flex-col divide-y divide-slate-900/6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={resolveHref(link.href, link.isRoute)}
                  onClick={link.isRoute ? () => setMobileOpen(false) : (e) => handleHashClick(e, link.href)}
                  className="py-3.5 text-[16px] font-medium text-[#0B101A] hover:text-[#2563EB] transition-colors flex items-center justify-between no-underline"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <Link
              href={isHome ? "#contact" : "/#contact"}
              onClick={(e) => handleHashClick(e, "#contact")}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0B101A] text-white text-[14px] font-medium hover:bg-[#1E293B] transition-colors no-underline"
            >
              <span>Start a project</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
