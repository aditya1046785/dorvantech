"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  applicationQuestions,
  emptyAnswers,
  restoreApplicationDraft,
  resumeMetadataError,
  validateAnswer,
  validateApplicationAnswers,
  type ApplicationAnswers,
} from "@/lib/application-schema";

export function useApplicationSession({
  slug,
  preview,
  revision,
}: {
  slug: string;
  preview: boolean;
  revision: number;
}) {
  const storageKey = `dorvantech:application-${preview ? "preview" : "live"}:v1:${slug}`;
  const [initial] = useState(() => {
    try {
      return {
        draft: restoreApplicationDraft(sessionStorage.getItem(storageKey)),
        available: true,
      };
    } catch {
      return { draft: null, available: false };
    }
  });
  const [answers, setAnswers] = useState<ApplicationAnswers>(
    initial.draft?.answers ?? { ...emptyAnswers },
  );
  const [step, setStep] = useState(initial.draft?.step ?? "name");
  const [requestKey, setRequestKey] = useState(
    initial.draft?.requestKey ?? crypto.randomUUID(),
  );
  const [submitting, setSubmitting] = useState(false);
  const [registration, setRegistration] = useState("");
  const [error, setError] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [checking, setChecking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [consent, setConsent] = useState(false);
  const [storageFailed, setStorageFailed] = useState(!initial.available);
  const [restored, setRestored] = useState(Boolean(initial.draft));
  const heading = useRef<HTMLHeadingElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const checkSequence = useRef(0);

  const questions = applicationQuestions(answers);
  const steps = [...questions.map((q) => q.key), "resume", "review"];
  const index = Math.max(0, steps.indexOf(step));
  const question = questions.find((q) => q.key === step);

  useEffect(() => {
    if (registration) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({ version: 1, savedAt: Date.now(), answers, step, requestKey }),
      );
    } catch { /* Private browsing may disable session storage. */ }
  }, [answers, step, storageKey, requestKey, registration]);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!registration && (resume || storageFailed)) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [resume, storageFailed, registration]);

  function go(next: string) {
    setStep(next);
    setError("");
  }

  function edit(key: string) {
    setEditing(true);
    go(key);
  }

  async function submitApplication() {
    if (preview || submitting) return;
    const problems = validateApplicationAnswers(answers);
    if (problems.length) {
      edit(problems[0].key);
      setError(problems[0].error);
      return;
    }
    if (!resume) {
      edit("resume");
      setError("Please select your résumé again.");
      return;
    }
    if (!consent) {
      setError("Please confirm your details and recruitment acknowledgment.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const body = new FormData();
      body.set("application", JSON.stringify({ slug, requestKey, revision, answers, consent }));
      body.set("resume", resume);
      const response = await fetch("/api/applications", { method: "POST", body });
      const result = await response.json();
      if (!response.ok || typeof result.registration !== "string") {
        throw Error(result.error || "We couldn’t submit your application. Please try again.");
      }
      setRegistration(result.registration);
      setResume(null);
      try { sessionStorage.removeItem(storageKey); } catch { /* noop */ }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Unable to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function continueQuestion(event: FormEvent) {
    event.preventDefault();
    if (step === "review") {
      void submitApplication();
      return;
    }
    if (step === "resume") {
      if (!resume) { setError("Please choose your PDF résumé."); return; }
    } else if (question) {
      const message = validateAnswer(question.key, answers[question.key]);
      if (message) { setError(message); return; }
      setAnswers((prev) => ({ ...prev, [question.key]: prev[question.key].trim() }));
    }
    go(editing ? "review" : (steps[index + 1] ?? "review"));
    setEditing(false);
  }

  function skip() {
    if (!question?.optional) return;
    setAnswers((prev) => ({ ...prev, [question.key]: "" }));
    go(editing ? "review" : steps[index + 1]);
    setEditing(false);
  }

  async function chooseResume(file?: File) {
    const sequence = ++checkSequence.current;
    setError("");
    setResume(null);
    setChecking(false);
    if (!file) return;
    const metadataError = resumeMetadataError(file);
    if (metadataError) { setError(metadataError); return; }
    setChecking(true);
    try {
      const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      if (sequence !== checkSequence.current) return;
      if (String.fromCharCode(...header) !== "%PDF-") {
        setError("This file does not appear to be a PDF. Please choose another file.");
        return;
      }
      setResume(file);
    } catch {
      if (sequence === checkSequence.current) setError("We couldn’t read this file. Please select it again.");
    } finally {
      if (sequence === checkSequence.current) setChecking(false);
    }
  }

  function clearDraft() {
    setRequestKey(crypto.randomUUID());
    checkSequence.current++;
    try { sessionStorage.removeItem(storageKey); setStorageFailed(false); } catch { setStorageFailed(true); }
    setAnswers({ ...emptyAnswers });
    setResume(null);
    setConsent(false);
    setRestored(false);
    setEditing(false);
    setChecking(false);
    go("name");
  }

  return {
    answers, setAnswers, step, submitting, registration, error, setError,
    resume, checking, editing, setEditing, consent, setConsent,
    storageFailed, restored, heading, fileInput, questions, steps, index,
    question, go, edit, continueQuestion, skip, chooseResume, clearDraft,
    issues: validateApplicationAnswers(answers),
  };
}
