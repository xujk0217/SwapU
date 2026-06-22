import Link from "next/link";
import React from "react";
import type { ReactElement } from "react";
import { AuthShell } from "../auth-shell";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage(): ReactElement {
  return (
    <AuthShell eyebrow="註冊" title="建立你的校園交易身份" description="填入學校信箱與基本名稱，完成信箱驗證後就能開始使用 SwapU。">
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        已經有帳號？{" "}
        <Link className="font-bold text-amber-700 hover:text-amber-800" href="/auth/sign-in">
          前往登入
        </Link>
      </p>
    </AuthShell>
  );
}
