"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { type FormEvent, type ReactElement, useState } from "react";
import { Field, StatusMessage, SubmitButton } from "../auth-form-fields";

export function SignUpForm(): ReactElement {
  const router = useRouter();
  const [status, setStatus] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email,
        password: form.get("password"),
        displayName: form.get("displayName")
      })
    });

    setIsSubmitting(false);
    if (!response.ok) {
      setStatus({ message: "註冊失敗，請確認資料或改用學校信箱。", tone: "error" });
      return;
    }

    router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Field id="displayName" label="顯示名稱" name="displayName" placeholder="例如：北大阿凱" required type="text" />
      <Field id="email" label="學校信箱" name="email" placeholder="student@university.edu.tw" required type="email" />
      <Field id="password" label="密碼" minLength={8} name="password" required type="password" />
      {status ? <StatusMessage message={status.message} tone={status.tone} /> : null}
      <SubmitButton disabled={isSubmitting}>{isSubmitting ? "建立中..." : "建立帳號"}</SubmitButton>
    </form>
  );
}
