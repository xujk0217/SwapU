import Link from "next/link";
import React from "react";
import type { ReactElement, ReactNode } from "react";

export function AdminShell({ children }: { children: ReactNode }): ReactElement {
  return (
    <main className="min-h-screen bg-[#f4efe6] text-slate-950">
      <header className="border-b border-slate-900/10 bg-[#fffaf1]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link className="text-sm font-black uppercase tracking-[0.32em] text-slate-950" href="/admin">
            SwapU Admin
          </Link>
          <div className="flex items-center gap-4 text-sm font-bold text-slate-700">
            <Link href="/admin/reports">檢舉佇列</Link>
            <Link href="/admin/schools">學校網域</Link>
            <Link href="/admin/audit">稽核紀錄</Link>
            <Link className="rounded-full bg-slate-950 px-4 py-2 text-white" href="/app">
              返回市集
            </Link>
          </div>
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
    </main>
  );
}

export function AdminDenied(): ReactElement {
  return (
    <AdminShell>
      <section className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-red-900 shadow-xl shadow-red-900/5">
        <p className="text-sm font-bold uppercase tracking-[0.28em]">權限不足</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight">需要管理員權限</h1>
        <p className="mt-4 max-w-2xl leading-7">此區域只開放 ADMIN 使用者。請使用管理員帳號登入後再試。</p>
      </section>
    </AdminShell>
  );
}
