"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { isDatabaseUnavailable } from "@/lib/database-errors";
import { requireOwner } from "@/lib/auth";
import {
  authenticateOwner,
  deleteOwnerSession,
  revokeAllOwnerSessions,
  updateOwnerPassword,
} from "@/logic/auth-actions";
import { revalidateProjectsPublic } from "@/logic/cache";
import { isAllowedOrigin } from "@/logic/http";
import { mutateProjectIntent, saveProjectFromForm } from "@/logic/projects";

export type Result = {
  error?: string;
  success?: string;
  id?: string;
  version?: number;
};

export async function login(_: Result, form: FormData): Promise<Result> {
  if (!process.env.DATABASE_URL_POOLED) {
    return { error: "Database setup is required. See the setup guide." };
  }
  const h = await headers();
  if (!isAllowedOrigin(h.get("origin"))) {
    return { error: "Request origin is not allowed." };
  }
  try {
    const auth = await authenticateOwner(
      String(form.get("email") || ""),
      String(form.get("password") || ""),
      String(form.get("code") || ""),
    );
    if ("error" in auth) return auth;
    (await cookies()).set("owner-session", auth.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 43200,
    });
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      console.error("Owner login: database connection unavailable.");
      return {
        error:
          "The database is temporarily unavailable. Please try signing in again shortly.",
      };
    }
    throw error;
  }
  redirect("/aditya");
}

export async function logout() {
  const s = await requireOwner();
  await deleteOwnerSession(s.id);
  (await cookies()).delete("owner-session");
  redirect("/aditya");
}

function mapProjectSaveError(e: unknown): Result {
  if (
    e instanceof Prisma.PrismaClientKnownRequestError &&
    (e.code === "P2002" || (e.code === "P2010" && e.meta?.code === "23505"))
  ) {
    return { error: "That slug is already in use." };
  }
  if (
    e instanceof Prisma.PrismaClientKnownRequestError ||
    isDatabaseUnavailable(e)
  ) {
    return {
      error:
        "The database could not complete the save. Your changes are still here. Please try again.",
    };
  }
  return {
    error:
      e instanceof Error
        ? e.message
        : "Unable to save. Your changes are still in the form.",
  };
}

export async function saveProject(_: Result, f: FormData): Promise<Result> {
  await requireOwner();
  try {
    const { id, mode, slug, saved } = await saveProjectFromForm(f);
    revalidateProjectsPublic(slug);
    revalidatePath(`/aditya/projects/${saved.id}`);
    return {
      id: saved.id,
      version: saved.version,
      success: id
        ? `${mode === "publish" ? "Published" : "Draft saved"}.`
        : `Saved. Open this project from the project list to continue editing. ID: ${saved.id}`,
    };
  } catch (e) {
    return mapProjectSaveError(e);
  }
}

export async function projectAction(f: FormData) {
  await requireOwner();
  const slug = await mutateProjectIntent(
    String(f.get("id")),
    String(f.get("intent")),
  );
  revalidateProjectsPublic(slug);
}

export async function changePassword(_: Result, f: FormData): Promise<Result> {
  await requireOwner();
  const result = await updateOwnerPassword(
    String(f.get("current") || ""),
    String(f.get("password") || ""),
  );
  if (result.error) return result;
  (await cookies()).delete("owner-session");
  redirect("/aditya");
}

export async function revokeSessions() {
  await requireOwner();
  await revokeAllOwnerSessions();
  (await cookies()).delete("owner-session");
  redirect("/aditya");
}
