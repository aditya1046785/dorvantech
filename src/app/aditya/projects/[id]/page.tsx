import Link from "@/components/NavigationLink";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { contentSchema } from "@/lib/project-schema";
import { getAdminProjectById } from "@/logic/projects";
import { ProjectForm } from "@/components/admin/Forms";
export default async function Edit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const { id } = await params;
  const p = await getAdminProjectById(id);
  if (!p) notFound();
  return (
    <>
      <h1>Edit project</h1>
      <Link href={`/aditya/projects/${id}/preview`}>Preview saved draft ↗</Link>
      <ProjectForm
        project={{
          id: p.id,
          slug: p.slug,
          version: p.version,
          homepage: p.homepage,
          content: contentSchema.parse(p.draft),
          published: p.published !== null,
        }}
      />
    </>
  );
}
