"use client";

import React, { type ReactElement, useEffect, useState } from "react";
import { AdminDenied, AdminShell } from "../admin-shell";
import type { AuditLog, MeResponse } from "../admin-types";

export function AdminAuditClient(): ReactElement {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isAllowed, setIsAllowed] = useState<boolean | null>(null);
  const [status, setStatus] = useState("載入稽核紀錄中...");

  useEffect(() => {
    void fetch("/api/auth/me")
      .then(async (response) => (response.ok ? ((await response.json()) as MeResponse).user.isAdmin : false))
      .then((allowed) => {
        setIsAllowed(allowed);
        if (!allowed) return;
        void fetch("/api/admin/audit-logs")
          .then(async (response) => {
            if (!response.ok) throw new Error("audit");
            const payload = (await response.json()) as AuditLog[];
            setLogs(payload);
            setStatus(payload.length === 0 ? "目前沒有稽核紀錄。" : "");
          })
          .catch(() => setStatus("無法載入稽核紀錄。"));
      })
      .catch(() => setIsAllowed(false));
  }, []);

  if (isAllowed === false) return <AdminDenied />;

  return (
    <AdminShell>
      <section className="space-y-6">
        <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">稽核紀錄</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">管理操作歷程</h1>
          <p className="mt-3 leading-7 text-slate-600">檢視管理員、動作、目標與原因，協助追蹤後台操作。</p>
        </div>
        {status ? <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
        <div className="grid gap-3">
          {logs.map((log) => (
            <article key={log.id} className="rounded-3xl border border-slate-900/10 bg-[#fffaf1] p-5 shadow-lg shadow-amber-900/5">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-700">{log.action}</p>
              <h2 className="mt-2 text-xl font-black">{log.targetType}：{log.targetId}</h2>
              <p className="mt-2 text-sm text-slate-600">管理員：{log.adminId}</p>
              <p className="mt-2 text-sm text-slate-600">原因：{log.reason}</p>
            </article>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
