"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  saveVacancy,
  type VacancyResult,
} from "@/app/aditya/internships/actions";
import { emptyVacancy, type VacancyContent } from "@/lib/vacancy-schema";
import {
  VacancySelectFields,
  VacancyTextFields,
} from "./VacancyFormFields";

type VacancyRecord = {
  id: string;
  slug: string;
  version: number;
  status: string;
  published: boolean;
  content: VacancyContent;
};

export function VacancyForm({ vacancy }: { vacancy?: VacancyRecord }) {
  const [state, action, pending] = useActionState(
    async (previous: VacancyResult, form: FormData) => {
      const result = await saveVacancy(previous, form);
      return { ...result, version: result.version ?? previous.version };
    },
    { version: vacancy?.version ?? 1 },
  );
  const dirty = useRef(false);
  useEffect(() => {
    if (state.success) dirty.current = false;
  }, [state]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const [content, setContent] = useState(() =>
    Object.fromEntries(
      Object.entries(vacancy?.content ?? emptyVacancy).map(([key, value]) => [
        key,
        String(value),
      ]),
    ),
  );
  const [slug, setSlug] = useState(vacancy?.slug ?? "");
  const change = (key: string, value: string) =>
    setContent((previous) => ({ ...previous, [key]: value }));

  return (
    <form
      action={action}
      className="adm-glass"
      onChange={() => {
        dirty.current = true;
      }}
    >
      <input type="hidden" name="id" value={vacancy?.id ?? ""} />
      <input
        type="hidden"
        name="version"
        value={state.version ?? vacancy?.version ?? 1}
      />
      <p>
        Save a draft with just a title and URL. Complete the description and
        deadline before publishing. Descriptions use plain text; line breaks are
        preserved.
      </p>
      <label>
        URL slug
        <input
          name="slug"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          maxLength={100}
          readOnly={vacancy?.published}
          placeholder="frontend-development-intern"
        />
      </label>
      <VacancySelectFields content={content} onChange={change} />
      <VacancyTextFields content={content} onChange={change} />
      <div aria-live="polite">
        {state.error && <p role="alert">{state.error}</p>}
        {state.success && <p>{state.success}</p>}
      </div>
      <div className="vacancy-actions">
        {vacancy?.status === "ARCHIVED" ? (
          <button name="intent" value="restore" disabled={pending}>
            Restore as draft
          </button>
        ) : (
          <>
            <button name="intent" value="save" disabled={pending}>
              Save draft
            </button>
            <button
              className="adm-primary"
              name="intent"
              value="publish"
              disabled={pending}
            >
              {vacancy?.status === "CLOSED"
                ? "Publish and reopen"
                : "Publish saved changes"}
            </button>
            {vacancy?.status === "PUBLISHED" && (
              <button name="intent" value="close" disabled={pending}>
                Close applications
              </button>
            )}
            {vacancy && (
              <button name="intent" value="archive" disabled={pending}>
                Archive
              </button>
            )}
          </>
        )}
        {pending && <span role="status">Saving…</span>}
      </div>
    </form>
  );
}
