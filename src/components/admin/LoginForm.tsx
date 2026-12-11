"use client";
import { useActionState } from "react";
import { login } from "@/app/aditya/actions";
import { SubmitButton } from "./SubmitButton";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action}>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={256}
        />
      </label>
      <label>
        Authenticator or recovery code
        <input
          name="code"
          autoComplete="one-time-code"
          required
          maxLength={20}
        />
      </label>
      <p role="alert">{state.error}</p>
      <SubmitButton className="adm-primary">Sign in securely</SubmitButton>
    </form>
  );
}
