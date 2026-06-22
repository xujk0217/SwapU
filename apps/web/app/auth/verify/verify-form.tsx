"use client";

import React from "react";
import { type FormEvent, type ReactElement, useState } from "react";
import { Field, StatusMessage, SubmitButton } from "../auth-form-fields";

export function VerifyForm({ email }: { email: string }): ReactElement {
  const [status, setStatus] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        code: form.get("code")
      })
    });

    setIsSubmitting(false);
    setStatus(
      response.ok
        ? { message: "信箱驗證完成，現在可以登入 SwapU。", tone: "success" }
        : { message: "驗證失敗，請確認驗證碼是否正確。", tone: "error" }
    );
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Field id="email" label="學校信箱" name="email" required type="email" value={email} readOnly={email.length > 0} />
      <Field id="code" inputMode="numeric" label="驗證碼" name="code" placeholder="輸入信件中的 6 位數字" required type="text" />
      {status ? <StatusMessage message={status.message} tone={status.tone} /> : null}
      <SubmitButton disabled={isSubmitting}>{isSubmitting ? "驗證中..." : "完成驗證"}</SubmitButton>
    </form>
  );
}
