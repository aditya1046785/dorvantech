import { publicProjects } from "@/lib/projects";
import { publicVacancies } from "@/lib/vacancies";
import { isDatabaseUnavailable } from "@/lib/database-errors";
import { CASE_STUDIES, type CaseStudy } from "@/content/home-work";
import { HomeExperience } from "@/components/home/HomeExperience";

// Prerender once per deployment, then serve cached HTML/RSC on Vercel.
// Admin mutations already invalidate "/". The interval also refreshes vacancy
// deadlines and database changes made outside the admin, on the next visit.
export const revalidate = 300;

async function loadProjectsForHome() {
  try {
    return await publicProjects();
  } catch (error) {
    if (process.env.NODE_ENV !== "production" && isDatabaseUnavailable(error)) {
      return null;
    }
    throw error;
  }
}

function mergePublishedProjects(
  dbProjects: Awaited<ReturnType<typeof publicProjects>>,
): CaseStudy[] {
  if (!dbProjects?.length) return CASE_STUDIES;
  const bySlug = new Map(dbProjects.map((p) => [p.slug, p]));

  return CASE_STUDIES.map((base) => {
    const match = base.slug ? bySlug.get(base.slug) : undefined;
    if (!match) return base;
    return {
      ...base,
      title: match.content.title,
      shortDescription: match.content.summary,
      url: match.content.url || base.url,
      stack: match.content.tags.length ? match.content.tags : base.stack,
    };
  });
}

export default async function HomePage() {
  const requireDb = process.env.NODE_ENV === "production";
  const [dbProjects, dbVacancies] = await Promise.all([
    loadProjectsForHome(),
    publicVacancies(requireDb),
  ]);

  const allCaseStudies = mergePublishedProjects(dbProjects);
  const featuredProjects = allCaseStudies.slice(0, 2);
  const totalProjectCount = dbProjects?.length ?? CASE_STUDIES.length;
  const vacancies = {
    configured: dbVacancies !== null,
    openCount: dbVacancies?.filter((v) => v.open).length ?? 0,
  };

  return (
    <HomeExperience
      featuredProjects={featuredProjects}
      allCaseStudies={allCaseStudies}
      totalProjectCount={totalProjectCount}
      vacancies={vacancies}
    />
  );
}
