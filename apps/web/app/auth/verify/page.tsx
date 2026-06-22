import Link from "next/link";
import React from "react";
import type { ReactElement } from "react";
import { AuthShell } from "../auth-shell";
import { VerifyForm } from "./verify-form";

type VerifyPageProps = {
  searchParams?: Promise<{ email?: string }>;
};

export default async function VerifyPage({ searchParams }: VerifyPageProps): Promise<ReactElement> {
  const params = await searchParams;
  const email = params?.email ?? "";
  return (
    <AuthShell eyebrow="信箱驗證" title="確認你是校園裡的一員" description="輸入寄到學校信箱的驗證碼，完成帳號啟用。">
      <VerifyForm email={email} />
      <p className="mt-6 text-center text-sm text-slate-600">
        已完成驗證？{" "}
        <Link className="font-bold text-amber-700 hover:text-amber-800" href="/auth/sign-in">
          回到登入
        </Link>
      </p>
    </AuthShell>
  );
}
