"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { type FormEvent, type ReactElement, useState } from "react";
import { Field, StatusMessage, SubmitButton } from "../auth-form-fields";

export function SignInForm(): ReactElement {
  const router = useRouter();
  const [status, setStatus] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password")
      })
    });

    setIsSubmitting(false);
    if (!response.ok) {
      setStatus({ message: "登入失敗，請確認學校信箱與密碼。", tone: "error" });
      return;
    }

    setStatus({ message: "登入成功，正在前往校園市集。", tone: "success" });
    router.push("/app");
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Field id="email" label="學校信箱" name="email" placeholder="student@university.edu.tw" required type="email" />
      <Field id="password" label="密碼" minLength={8} name="password" required type="password" />
      {status ? <StatusMessage message={status.message} tone={status.tone} /> : null}
      <SubmitButton disabled={isSubmitting}>{isSubmitting ? "登入中..." : "登入"}</SubmitButton>
    </form>
  );
}
