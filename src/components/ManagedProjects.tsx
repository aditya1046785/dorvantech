import Link from "@/components/NavigationLink";
import { LegacyWork } from "./LegacyWork";
import { CodeVisual } from "./ProjectVisuals";
import { publicProjects } from "@/lib/projects";
import { selectHomepageProjects } from "@/lib/project-selection";
import { getSiteFeaturedId } from "@/logic/projects";

export { CodeVisual, CaseContent } from "./ProjectVisuals";

export function ProjectCard({
  project: p,
  large = false,
}: {
  project: NonNullable<Awaited<ReturnType<typeof publicProjects>>>[number];
  large?: boolean;
}) {
  return (
    <article key={p.id} className={large ? "featured-project" : "project-card"}>
      <Link href={`/work/${p.slug}`} aria-label={`Explore ${p.content.title}`}>
        <CodeVisual content={p.content} />
      </Link>
      <div className="project-copy">
        <span className="eyebrow">{p.content.category}</span>
        <h3>{p.content.title}</h3>
        <p>{p.content.summary}</p>
        <div className="tags">
          {p.content.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <Link className="text-link" href={`/work/${p.slug}`}>
          Explore the project
        </Link>
      </div>
    </article>
  );
}

export async function ManagedProjects() {
  const [projects, featuredId] = await Promise.all([
    publicProjects(),
    process.env.DATABASE_URL_POOLED ? getSiteFeaturedId() : null,
  ]);
  if (projects === null) return <LegacyWork />;
  const { visible, featured } = selectHomepageProjects(projects, featuredId);
  if (!visible.length) return null;
  return (
    <section id="work" className="section-wrap section-space">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SELECTED WORK</p>
          <h2>
            Real problems.
            <br />
            <span>Working solutions.</span>
          </h2>
        </div>
        <p>
          Connected platforms, developer tools and applied AI. A closer look at
          what we build.
        </p>
      </div>
      {featured && <ProjectCard project={featured} large />}
      <div className="project-grid">
        {visible
          .filter((p) => p.id !== featured?.id)
          .map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
      </div>
      {projects.length > visible.length && (
        <div className="work-actions">
          <Link className="action" href="/work">
            View all projects
          </Link>
        </div>
      )}
    </section>
  );
}
