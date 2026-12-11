"use client";
import { useActionState } from "react";
import { changePassword } from "@/app/aditya/actions";
import { SubmitButton } from "./SubmitButton";

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, {});
  return (
    <form action={action}>
      <label>
        Current password
        <input
          type="password"
          name="current"
          autoComplete="current-password"
          required
        />
      </label>
      <label>
        New password
        <input
          type="password"
          name="password"
          minLength={16}
          maxLength={256}
          autoComplete="new-password"
          required
        />
      </label>
      <p role="alert">{state.error}</p>
      <SubmitButton className="adm-primary">
        Change password and sign out
      </SubmitButton>
    </form>
  );
}
