import type { Metadata } from "next";
import Link from "@/components/NavigationLink";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CASE_STUDIES } from "@/content/home-work";
import { publicProjects } from "@/lib/projects";
import { isDatabaseUnavailable } from "@/lib/database-errors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our work | DORVANTECH",
  description:
    "Explore our projects, from connected platforms and developer tools to applied AI.",
  alternates: { canonical: "/work" },
};

interface WorkArchiveCard {
  id: string;
  href: string;
  eyebrow: string;
  title: string;
  summary: string;
  tags: string[];
  image?: string;
}

const IMAGE_BY_SLUG: Record<string, string> = {
  "nirashray-foundation": "/images/home/case-nirashray.jpg",
  "kashi-sanatan-seva": "/images/home/case-kashi-studio.jpg",
};

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  let projects: Awaited<ReturnType<typeof publicProjects>> = null;
  try {
    projects = await publicProjects();
  } catch (error) {
    if (process.env.NODE_ENV === "production" || !isDatabaseUnavailable(error)) {
      throw error;
    }
  }
  const { page: rawPage } = await searchParams;
  const requested =
    typeof rawPage === "string" && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;

  const items: WorkArchiveCard[] = projects === null
    ? CASE_STUDIES.map((p) => ({
        id: p.id,
        href: p.slug ? `/work/${p.slug}` : "/#work",
        eyebrow: p.categoryLabel,
        title: p.title,
        summary: p.shortDescription,
        tags: p.stack.slice(0, 4),
        image: p.image,
      }))
    : projects.map((p) => ({
        id: p.id,
        href: `/work/${p.slug}`,
        eyebrow: p.content.category,
        title: p.content.title,
        summary: p.content.summary,
        tags: p.content.tags.slice(0, 4),
        image: IMAGE_BY_SLUG[p.slug],
      }));

  const totalPages = Math.max(1, Math.ceil(items.length / 9));
  const page = Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(requested, totalPages))
    : 1;
  const pageItems = items.slice((page - 1) * 9, page * 9);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] text-[#0B101A]">
      <Header />
      <main id="main" className="flex-1 max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-10 pt-[112px] sm:pt-[124px] pb-20 sm:pb-28">
        <Link
          href="/#work"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0B101A] transition-colors no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <header className="mt-8 pb-12 sm:pb-14 border-b border-slate-900/8 max-w-[700px]">
          <p className="text-[13px] font-medium text-[#2563EB] mb-4">Our work</p>
          <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.04] tracking-[-0.036em] text-[#0B101A]">
            Explore what we build.
          </h1>
          <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.64] text-[#475569]">
            Connected platforms, developer tools, and applied AI. Discover the ideas, challenges, and solutions behind our projects.
          </p>
        </header>

        {pageItems.length ? (
          <div className="pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pageItems.map((item) => (
              <article
                key={item.id}
                className="group rounded-[26px] border border-slate-900/8 bg-white overflow-hidden shadow-[0_24px_56px_-34px_rgba(15,23,42,0.14)] hover:border-slate-900/18 transition-all flex flex-col justify-between"
              >
                {item.image && (
                  <div className="aspect-[16/10] overflow-hidden bg-[#EEF2F8]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                )}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <p className="text-[12px] font-medium text-[#2563EB] mb-2">{item.eyebrow}</p>
                    <h2 className="font-display text-[21px] font-bold tracking-[-0.022em] text-[#0B101A]">
                      {item.title}
                    </h2>
                    <p className="mt-2.5 text-[14px] leading-[1.6] text-[#475569]">{item.summary}</p>
                    {item.tags.length > 0 && (
                      <p className="mt-4 text-[12px] text-[#64748B]">{item.tags.join(" · ")}</p>
                    )}
                  </div>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0B101A] hover:text-[#2563EB] transition-colors no-underline"
                  >
                    <span>Explore project</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="pt-12 text-[15px] text-[#475569]">
            New projects are on the way. Check back soon.
          </p>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Project pages"
            className="mt-12 flex items-center justify-center gap-4 text-[13px] text-[#475569]"
          >
            {page > 1 && (
              <Link
                href={page === 2 ? "/work" : `/work?page=${page - 1}`}
                className="px-4 py-2 rounded-full border border-slate-900/12 bg-white text-[#0B101A] font-medium hover:border-slate-900/24 no-underline"
              >
                Previous
              </Link>
            )}
            <span aria-live="polite" className="font-mono tabular-nums">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/work?page=${page + 1}`}
                className="px-4 py-2 rounded-full border border-slate-900/12 bg-white text-[#0B101A] font-medium hover:border-slate-900/24 no-underline"
              >
                Next
              </Link>
            )}
          </nav>
        )}
      </main>
      <Footer />
    </div>
  );
}
