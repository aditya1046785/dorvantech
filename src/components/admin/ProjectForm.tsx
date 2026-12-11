"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { saveProject, type Result } from "@/app/aditya/actions";
import { emptyContent, type ProjectContent } from "@/lib/project-schema";

function Submit({
  children,
  name,
  value,
}: {
  children: React.ReactNode;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className="adm-primary" disabled={pending} name={name} value={value}>
      {pending ? "Working…" : children}
    </button>
  );
}

function ProjectField({
  fieldKey,
  label,
  value,
  onChange,
  multi = false,
  required = false,
  max = 12000,
}: {
  fieldKey: keyof ProjectContent;
  label: string;
  value: string;
  onChange: (value: string) => void;
  multi?: boolean;
  required?: boolean;
  max?: number;
}) {
  return (
    <label>
      {label}
      {multi ? (
        <textarea name={fieldKey} value={value} onChange={(e) => onChange(e.target.value)} rows={4} maxLength={max} required={required} />
      ) : (
        <input name={fieldKey} value={value} onChange={(e) => onChange(e.target.value)} maxLength={max} required={required} />
      )}
    </label>
  );
}

export function ProjectForm({
  project,
}: {
  project?: {
    id: string;
    slug: string;
    version: number;
    homepage: boolean;
    content: ProjectContent;
    published: boolean;
  };
}) {
  const [state, action] = useActionState(
    async (previous: Result, form: FormData) => {
      const result = await saveProject(previous, form);
      return { ...result, version: result.version ?? previous.version };
    },
    { version: project?.version ?? 0 },
  );
  const dirty = useRef(false);
  const router = useRouter();
  useEffect(() => {
    if (state.success) {
      dirty.current = false;
      if (state.id && !project?.id) router.replace(`/aditya/projects/${state.id}`);
    }
  }, [state, router, project?.id]);
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const [c, setContent] = useState(() =>
    Object.fromEntries(
      Object.entries(project?.content ?? emptyContent).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join("\n") : String(value),
      ]),
    ),
  );
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [homepage, setHomepage] = useState(project?.homepage ?? true);
  const change = (key: string, value: string) =>
    setContent((previous) => ({ ...previous, [key]: value }));
  const field = (key: keyof ProjectContent, label: string, multi = false, required = false, max = 12000) => (
    <ProjectField key={key} fieldKey={key} label={label} value={c[key]} onChange={(v) => change(key, v)} multi={multi} required={required} max={max} />
  );

  return (
    <form action={action} onChange={() => { dirty.current = true; }} className="adm-editor">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <input type="hidden" name="version" value={state.version ?? project?.version ?? 0} />
      <div className="adm-glass">
        <h2>Project identity</h2>
        {field("title", "Title", false, true, 80)}
        <label>
          URL slug
          <input name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} readOnly={project?.published} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} />
          <small>Lowercase words separated by hyphens. Locked after first publication.</small>
        </label>
        {field("category", "Category", false, true, 80)}
        {field("positioning", "Positioning line", false, false, 160)}
        {field("summary", "Homepage summary", true, true, 240)}
        {field("tags", "Tags — one per line, up to six", true)}
        <label className="adm-check">
          <input name="homepage" type="checkbox" checked={homepage} onChange={(e) => setHomepage(e.target.checked)} />
          Show on homepage
        </label>
        <small>Eligible for one of 3 homepage spots. The featured project appears first, followed by project order. All published projects appear on the full portfolio page.</small>
      </div>
      <div className="adm-glass">
        <h2>Case study</h2>
        {field("overview", "Overview", true, true)}
        {field("problem", "The problem", true)}
        {field("solution", "The solution", true)}
        {field("features", "Features — one per line", true)}
        {field("steps", "Process steps — one per line", true)}
        {field("outcomes", "Outcomes", true)}
      </div>
      <div className="adm-glass">
        <h2>Links and search</h2>
        {field("url", "Live website — HTTPS")}
        {field("repository", "Repository — HTTPS")}
        {field("seoTitle", "SEO title", false, false, 60)}
        {field("seoDescription", "SEO description", true, false, 160)}
      </div>
      <div className="adm-glass">
        <h2>Procedural illustration</h2>
        <label>
          Visual preset
          <select name="preset" value={c.preset} onChange={(e) => change("preset", e.target.value)}>
            {["foundation", "beats", "career", "network", "abstract"].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>
          Accent
          <select name="accent" value={c.accent} onChange={(e) => change("accent", e.target.value)}>
            {["#3157D5", "#166534", "#92400E", "#7C3AED"].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>
          Visual seed
          <input type="number" name="seed" value={c.seed} onChange={(e) => change("seed", e.target.value)} min={0} max={9999} required />
        </label>
        <p>Visuals are generated entirely from code.</p>
      </div>
      <div className="adm-save">
        <span>Changes remain private until published</span>
        <p role="alert">{state.error}</p>
        <p role="status">{state.success}</p>
        <Submit name="intent" value="save">Save draft</Submit>
        <Submit name="intent" value="publish">Publish changes</Submit>
      </div>
    </form>
  );
}
