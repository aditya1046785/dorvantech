"use client";

import { usePathname } from "next/navigation";
import Link from "@/components/NavigationLink";

const links = [
  ["Overview", "/aditya"],
  ["Projects", "/aditya#projects"],
  ["Internships", "/aditya/internships"],
  ["Applicants", "/aditya/internships/applications"],
  ["Recruitment settings", "/aditya/internships/settings"],
  ["Security", "/aditya/security"],
] as const;

export function SidebarLinks() {
  const pathname = usePathname();
  const active = pathname.startsWith("/aditya/projects/")
    ? "/aditya#projects"
    : links
        .filter(
          ([, href]) =>
            !href.includes("#") &&
            (pathname === href ||
              (href !== "/aditya" && pathname.startsWith(`${href}/`))),
        )
        .sort((a, b) => b[1].length - a[1].length)[0]?.[1];
  return (
    <nav aria-label="Workspace">
      {links.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          aria-current={active === href ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
      <a href="/" target="_blank" rel="noreferrer">
        View website ↗
      </a>
    </nav>
  );
}
