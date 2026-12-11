"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useInquiryContext } from "@/components/InquiryContext";

export interface InquiryFormState {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  services: string[];
  message: string;
  timeline: string;
  company_website: string;
}

export interface InquiryFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMPTY_FORM: InquiryFormState = {
  name: "",
  email: "",
  phone: "",
  organisation: "",
  services: [],
  message: "",
  timeline: "Not sure yet",
  company_website: "",
};

export function validateInquiryField(name: string, value: string): string | undefined {
  if (name === "name" && (!value.trim() || value.trim().length < 2 || value.length > 100)) {
    return "Enter your name.";
  }
  if (name === "email") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value.trim() || !emailRegex.test(value.trim())) {
      return "Enter an email address like name@company.com.";
    }
  }
  if (name === "message" && (!value.trim() || value.trim().length < 20 || value.length > 2000)) {
    return "Describe your project in at least 20 characters.";
  }
  return undefined;
}

export function useInquiryForm() {
  const { selectedService, setSelectedService } = useInquiryContext();
  const [form, setForm] = useState<InquiryFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<InquiryFormErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState(false);
  const startedAt = useRef(0);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const [previousService, setPreviousService] = useState(selectedService);
  if (previousService !== selectedService) {
    setPreviousService(selectedService);
    if (selectedService && !form.services.includes(selectedService)) {
      setForm({ ...form, services: [...form.services, selectedService] });
    }
  }

  useEffect(() => {
    if (isSuccess) {
      successRef.current?.focus({ preventScroll: true });
      successRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [isSuccess]);

  const handleBlur = (field: "name" | "email" | "message") => {
    setErrors((prev) => ({ ...prev, [field]: validateInquiryField(field, form[field]) }));
  };

  const toggleService = (value: string) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(value)
        ? prev.services.filter((s) => s !== value)
        : [...prev.services, value],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setHasSubmitted(true);
    setServerError(false);
    const nextErrors: InquiryFormErrors = {
      name: validateInquiryField("name", form.name),
      email: validateInquiryField("email", form.email),
      message: validateInquiryField("message", form.message),
    };
    setErrors(nextErrors);
    if (nextErrors.name) { nameInputRef.current?.focus(); return; }
    if (nextErrors.email) { emailInputRef.current?.focus(); return; }
    if (nextErrors.message) { messageInputRef.current?.focus(); return; }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, startedAt: startedAt.current }),
      });
      if (!response.ok) throw new Error("API submission failed");
      setIsSuccess(true);
    } catch {
      setServerError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedService(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setHasSubmitted(false);
    setIsSuccess(false);
    setServerError(false);
    startedAt.current = Date.now();
  };

  return {
    form, setForm, errors, setErrors, hasSubmitted, submitting,
    isSuccess, serverError, nameInputRef, emailInputRef, messageInputRef,
    successRef, handleBlur, toggleService, handleSubmit, resetForm,
  };
}
