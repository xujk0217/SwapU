"use client";

import React, { type FormEvent, type ReactElement, useEffect, useState } from "react";
import { AdminDenied, AdminShell } from "../admin-shell";
import type { MeResponse } from "../admin-types";

export function AdminSchoolsClient(): ReactElement {
  const [isAllowed, setIsAllowed] = useState<boolean | null>(null);
  const [status, setStatus] = useState("載入管理員權限中...");

  useEffect(() => {
    void fetch("/api/auth/me")
      .then(async (response) => (response.ok ? ((await response.json()) as MeResponse).user.isAdmin : false))
      .then((allowed) => {
        setIsAllowed(allowed);
        setStatus(allowed ? "" : "權限不足");
      })
      .catch(() => setIsAllowed(false));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>, action: "disable" | "enable") {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const domainId = String(form.get("domainId") ?? "").trim();
    const reason = String(form.get("reason") ?? "").trim();
    if (!domainId) return setStatus("請輸入網域 ID。");
    const response = await fetch(`/api/admin/domains/${domainId}/${action}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ reason }) });
    setStatus(response.ok ? "網域狀態已更新。" : "網域操作失敗，請確認 ID 與權限。");
  }

  if (isAllowed === false) return <AdminDenied />;

  return (
    <AdminShell>
      <section className="space-y-6">
        <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">學校網域</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">網域啟用狀態管理</h1>
          <p className="mt-3 leading-7 text-slate-600">目前後端只提供依網域 ID 啟用或停用。此頁不建立學校清單或分析圖表。</p>
        </div>
        {status ? <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
        <form className="grid gap-4 rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-lg shadow-amber-900/5">
          <label className="block text-sm font-semibold text-slate-800" htmlFor="domainId">網域 ID<input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="domainId" name="domainId" required type="text" /></label>
          <label className="block text-sm font-semibold text-slate-800" htmlFor="reason">原因<input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="reason" name="reason" type="text" /></label>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-2xl bg-red-700 px-5 py-3 font-bold text-white" onClick={(event) => event.currentTarget.form ? void submit({ preventDefault: () => event.preventDefault(), currentTarget: event.currentTarget.form } as FormEvent<HTMLFormElement>, "disable") : undefined} type="button">停用網域</button>
            <button className="rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white" onClick={(event) => event.currentTarget.form ? void submit({ preventDefault: () => event.preventDefault(), currentTarget: event.currentTarget.form } as FormEvent<HTMLFormElement>, "enable") : undefined} type="button">啟用網域</button>
          </div>
        </form>
      </section>
    </AdminShell>
  );
}
