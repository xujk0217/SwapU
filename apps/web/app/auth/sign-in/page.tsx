import Link from "next/link";
import React from "react";
import type { ReactElement } from "react";
import { AuthShell } from "../auth-shell";
import { SignInForm } from "./sign-in-form";

export default function SignInPage(): ReactElement {
  return (
    <AuthShell eyebrow="登入" title="回到你的校園交換圈" description="使用已驗證的學校信箱登入，繼續管理刊登、收藏與聊天。">
      <SignInForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        還沒有帳號？{" "}
        <Link className="font-bold text-amber-700 hover:text-amber-800" href="/auth/sign-up">
          建立 SwapU 帳號
        </Link>
      </p>
    </AuthShell>
  );
}
