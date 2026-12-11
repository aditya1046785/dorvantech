import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { contentSchema } from "@/lib/project-schema";
import { CaseContent } from "@/components/ProjectVisuals";
import { getAdminProjectById } from "@/logic/projects";
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const p = await getAdminProjectById((await params).id);
  if (!p) notFound();
  return (
    <>
      <p className="adm-eyebrow">PRIVATE PREVIEW · SAVED DRAFT</p>
      <div
        style={
          {
            background: "#080f1c",
            color: "#b0bdd1",
            borderRadius: 20,
            overflow: "hidden",
            "--navy": "#edf3fc",
          } as React.CSSProperties
        }
      >
        <CaseContent content={contentSchema.parse(p.draft)} />
      </div>
    </>
  );
}
