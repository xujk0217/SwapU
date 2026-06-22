"use client";

import React, { type ReactElement, useEffect, useState } from "react";
import { AdminDenied, AdminShell } from "./admin-shell";
import type { MeResponse } from "./admin-types";

export function AdminHomeClient(): ReactElement {
  const [isAllowed, setIsAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then(async (response) => (response.ok ? ((await response.json()) as MeResponse).user.isAdmin : false))
      .then(setIsAllowed)
      .catch(() => setIsAllowed(false));
  }, []);

  if (isAllowed === false) return <AdminDenied />;

  return (
    <AdminShell>
      <section className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-8 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">管理後台</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight">最低可用審核工具</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">處理檢舉、管理學校網域啟用狀態，並檢視稽核紀錄。此 MVP 聚焦必要的審核工作。</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <a className="rounded-3xl bg-white p-5 font-black text-slate-950" href="/admin/reports">檢舉佇列</a>
          <a className="rounded-3xl bg-white p-5 font-black text-slate-950" href="/admin/schools">學校網域</a>
          <a className="rounded-3xl bg-white p-5 font-black text-slate-950" href="/admin/audit">稽核紀錄</a>
        </div>
      </section>
    </AdminShell>
  );
}
