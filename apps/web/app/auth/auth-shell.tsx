import Link from "next/link";
import React from "react";
import type { ReactElement, ReactNode } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ eyebrow, title, description, children }: AuthShellProps): ReactElement {
  return (
    <main className="min-h-screen bg-[#f4efe6] px-6 py-10 text-slate-950">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] shadow-2xl shadow-amber-900/10 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative flex flex-col justify-between bg-slate-950 p-8 text-white lg:p-10">
          <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_20%,#fbbf24,transparent_28%),radial-gradient(circle_at_80%_10%,#38bdf8,transparent_24%),radial-gradient(circle_at_50%_80%,#34d399,transparent_26%)]" />
          <div className="relative">
            <Link href="/" className="text-sm font-semibold uppercase tracking-[0.35em] text-amber-200">
              SwapU
            </Link>
            <h1 className="mt-16 text-4xl font-black leading-tight tracking-tight lg:text-5xl">
              校園裡的二手交易，先從信任開始。
            </h1>
          </div>
          <div className="relative mt-12 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="text-sm leading-6 text-slate-200">
              只開放學校信箱驗證的同學加入，讓刊登、收藏、聊天與面交流程都保留在校園社群裡。
            </p>
          </div>
        </section>
        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">{eyebrow}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
            <div className="mt-8">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
