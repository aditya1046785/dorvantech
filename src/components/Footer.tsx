"use client";

import Link from "@/components/NavigationLink";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { CASE_STUDIES, type CaseStudy } from "@/content/home-work";
import { InstallAppButton } from "@/components/InstallAppButton";
import { FooterWordmark } from "@/components/FooterWordmark";

const NAV_ITEMS = [
  { label: "Our work", href: "#work", isRoute: false },
  { label: "Capabilities", href: "#capabilities", isRoute: false },
  { label: "Our process", href: "#process", isRoute: false },
  { label: "About & guarantees", href: "#about", isRoute: false },
  { label: "FAQ", href: "#faq", isRoute: false },
  { label: "Internships & vacancies", href: "/careers", isRoute: true },
];

export function Footer({
  onSelectProject,
}: {
  onSelectProject?: (project: CaseStudy) => void;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!isHome) return;
    e.preventDefault();
    if (href === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="relative bg-[#070A11] text-white overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full opacity-45"
        style={{
          background:
            "radial-gradient(ellipse, rgba(37,99,235,0.38) 0%, rgba(14,47,118,0.18) 42%, rgba(7,10,17,0) 72%)",
          filter: "blur(42px)",
        }}
      />

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-20 sm:pt-24">
        <div className="pb-14 sm:pb-16 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-[680px]">
            <h2 className="font-display text-[clamp(2.2rem,4.6vw,4rem)] font-bold leading-[1.03] tracking-[-0.036em] text-white">
              Ready to build something that fits your business?
            </h2>
            <p className="mt-4 text-[16px] text-slate-400">
              Thoughtfully built. Ready for what&rsquo;s next.
            </p>
          </div>
          <Link
            href={isHome ? "#contact" : "/#contact"}
            onClick={(e) => scrollToSection(e, "#contact")}
            className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white text-[#0B101A] text-[14px] font-semibold hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 self-start lg:self-end no-underline"
          >
            <span>Start a project</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <FooterWordmark>
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-14 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 sm:pb-14">
            <div className="lg:col-span-5">
              <Link
                href={isHome ? "#top" : "/"}
                onClick={(e) => scrollToSection(e, "#top")}
                className="font-display text-[20px] font-extrabold tracking-[-0.03em] text-white no-underline"
              >
                DORVANTECH.
              </Link>
              <p className="mt-3 text-[14px] leading-[1.6] text-slate-300 max-w-[300px]">
                Custom websites, full-stack software, and applied AI systems built together with you.
              </p>
              <div className="mt-4">
                <InstallAppButton />
              </div>
            </div>

            <div className="lg:col-span-3">
              <p className="text-[13px] font-semibold text-white mb-4">Navigation</p>
              <ul className="space-y-2.5 text-[14px] text-slate-300">
                {NAV_ITEMS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.isRoute || isHome ? link.href : `/${link.href}`}
                      onClick={link.isRoute ? undefined : (e) => scrollToSection(e, link.href)}
                      className="hover:text-white transition-colors no-underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <p className="text-[13px] font-semibold text-white mb-4">Selected projects</p>
              <ul className="space-y-2.5 text-[14px] text-slate-300">
                {CASE_STUDIES.map((project) => (
                  <li key={project.id}>
                    {onSelectProject ? (
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="hover:text-white transition-colors cursor-pointer text-left"
                      >
                        {project.title}
                      </button>
                    ) : (
                      <Link
                        href={project.slug ? `/work/${project.slug}` : "/work"}
                        className="hover:text-white transition-colors no-underline"
                      >
                        {project.title}
                      </Link>
                    )}
                  </li>
                ))}
                <li>
                  <a
                    href="https://dawavanta.dorvantech.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors no-underline"
                  >
                    Dawavanta
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-slate-400">
            <p>&copy; 2026 DORVANTECH</p>
            <p className="text-slate-500">Built with care. Connected by design.</p>
            <div className="flex items-center gap-6">
              <Link href="/privacy-policy" className="hover:text-white transition-colors no-underline">
                Privacy
              </Link>
              <Link href="/terms-of-service" className="hover:text-white transition-colors no-underline">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </FooterWordmark>
    </footer>
  );
}
