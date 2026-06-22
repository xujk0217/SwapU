import Link from "next/link";
import React from "react";
import type { ReactElement, ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }): ReactElement {
  return (
    <main className="min-h-screen bg-[#f4efe6] text-slate-950">
      <header className="border-b border-slate-900/10 bg-[#fffaf1]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link className="text-sm font-black uppercase tracking-[0.32em] text-slate-950" href="/app">
            SwapU
          </Link>
          <div className="flex items-center gap-4 text-sm font-bold text-slate-700">
            <Link href="/app/products">商品</Link>
            <Link href="/app/chats">聊天</Link>
            <Link href="/app/transactions">交易</Link>
            <Link href="/app/notifications">通知</Link>
            <Link href="/app/favorites">收藏</Link>
            <Link href="/app/profile">個人資料</Link>
            <Link className="rounded-full bg-slate-950 px-4 py-2 text-white" href="/app/products/new">
              刊登
            </Link>
          </div>
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
    </main>
  );
}
