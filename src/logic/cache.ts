import { revalidatePath, revalidateTag, updateTag } from "next/cache";

export function revalidateRecruitmentAdmin(
  paths: string[] = [],
  mode: "action" | "route" = "action",
): void {
  if (mode === "route") {
    revalidateTag("admin-recruitment", { expire: 0 });
  } else {
    updateTag("admin-recruitment");
  }
  for (const path of paths) {
    revalidatePath(path);
  }
}

export function revalidateProjectsPublic(slug?: string): void {
  updateTag("public-projects");
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/sitemap.xml");
  revalidatePath("/aditya");
  if (slug) {
    revalidatePath(`/work/${slug}`);
  }
}
