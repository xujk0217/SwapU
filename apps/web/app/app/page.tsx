import type { ReactElement } from "react";
import { AppShell } from "./app-shell";

export default function AppHomePage(): ReactElement {
  return (
    <AppShell>
      <section className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-8 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">SwapU Dashboard</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight">校園市集準備好了</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">
          這裡會整合刊登商品、收藏清單、聊天室、交易進度與通知。現在先作為已登入使用者的受保護入口。
        </p>
      </section>
    </AppShell>
  );
}
