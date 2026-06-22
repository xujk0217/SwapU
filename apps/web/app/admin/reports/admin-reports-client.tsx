"use client";

import React, { type ReactElement, useEffect, useState } from "react";
import { AdminDenied, AdminShell } from "../admin-shell";
import type { AdminReport, MeResponse } from "../admin-types";

type Status = { message: string; tone: "success" | "error" } | null;

export function AdminReportsClient(): ReactElement {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [isAllowed, setIsAllowed] = useState<boolean | null>(null);
  const [status, setStatus] = useState<Status>({ message: "載入檢舉中...", tone: "success" });

  async function loadReports() {
    const response = await fetch("/api/admin/reports");
    if (!response.ok) {
      setStatus({ message: "無法載入檢舉佇列。", tone: "error" });
      return;
    }
    const payload = (await response.json()) as AdminReport[];
    setReports(payload);
    setStatus(payload.length === 0 ? { message: "目前沒有待處理檢舉。", tone: "success" } : null);
  }

  useEffect(() => {
    void fetch("/api/auth/me")
      .then(async (response) => (response.ok ? ((await response.json()) as MeResponse).user.isAdmin : false))
      .then((allowed) => {
        setIsAllowed(allowed);
        if (allowed) void loadReports();
      })
      .catch(() => setIsAllowed(false));
  }, []);

  async function post(path: string, body: Record<string, unknown>) {
    const response = await fetch(path, { method: path.includes("/resolve") ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    setStatus(response.ok ? { message: "操作已送出。", tone: "success" } : { message: "操作失敗，請確認狀態與權限。", tone: "error" });
    if (response.ok) await loadReports();
  }

  if (isAllowed === false) return <AdminDenied />;

  return (
    <AdminShell>
      <section className="space-y-6">
        <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">檢舉佇列</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">待處理檢舉 {reports.length} 件</h1>
          <p className="mt-3 leading-7 text-slate-600">處理使用者、商品與訊息檢舉，必要時封鎖使用者或下架商品。</p>
        </div>
        {status ? <p className={`rounded-2xl border px-4 py-3 text-sm ${status.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"}`}>{status.message}</p> : null}
        <div className="grid gap-4">
          {reports.map((report) => (
            <article key={report.id} className="rounded-3xl border border-slate-900/10 bg-[#fffaf1] p-5 shadow-lg shadow-amber-900/5">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-700">{report.targetType} / {report.reason}</p>
              <h2 className="mt-2 text-xl font-black">目標 ID：{report.targetId}</h2>
              <p className="mt-2 text-sm text-slate-600">檢舉者：{report.reporterId}</p>
              <p className="mt-2 text-slate-700">{report.description ?? "沒有補充說明。"}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white" onClick={() => void post(`/api/admin/reports/${report.id}/resolve`, { resolution: "resolved", reason: "確認違規" })} type="button">確認違規並結案</button>
                <button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700" onClick={() => void post(`/api/admin/reports/${report.id}/resolve`, { resolution: "dismissed", reason: "證據不足" })} type="button">駁回檢舉</button>
                {report.targetType === "product" ? <button className="rounded-full bg-red-700 px-4 py-2 text-sm font-bold text-white" onClick={() => void post(`/api/admin/products/${report.targetId}/takedown`, { reason: "檢舉成立" })} type="button">下架商品</button> : null}
                {report.targetType === "product" ? <button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700" onClick={() => void post(`/api/admin/products/${report.targetId}/restore`, { reason: "復原商品" })} type="button">復原商品</button> : null}
                {report.targetType === "user" ? <button className="rounded-full bg-red-700 px-4 py-2 text-sm font-bold text-white" onClick={() => void post(`/api/admin/users/${report.targetId}/block`, { reason: "檢舉成立" })} type="button">封鎖使用者</button> : null}
                {report.targetType === "user" ? <button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700" onClick={() => void post(`/api/admin/users/${report.targetId}/unblock`, { reason: "復原使用者" })} type="button">解除封鎖</button> : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
