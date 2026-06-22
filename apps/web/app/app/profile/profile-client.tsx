"use client";

import React from "react";
import { type FormEvent, type ReactElement, useEffect, useState } from "react";

type MeResponse = {
  user: {
    id: string;
    email: string;
    nickname: string;
    avatarUrl?: string | null;
    school?: { id: string; name: string };
    year?: number | null;
    department?: string | null;
    isVerified: boolean;
    isAdmin: boolean;
    isBlocked: boolean;
  };
};

export function ProfileClient(): ReactElement {
  const [profile, setProfile] = useState<MeResponse | null>(null);
  const [status, setStatus] = useState<{ message: string; tone: "success" | "error" } | null>({ message: "載入個人資料中...", tone: "success" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void fetch("/api/auth/me").then(async (response) => {
      if (!response.ok) {
        setStatus({ message: "無法載入個人資料，請重新登入。", tone: "error" });
        return;
      }
      setProfile((await response.json()) as MeResponse);
      setStatus(null);
    });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);
    const form = new FormData(event.currentTarget);
    const yearValue = String(form.get("year") ?? "").trim();
    const response = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        nickname: form.get("nickname"),
        department: form.get("department"),
        year: yearValue ? Number(yearValue) : null
      })
    });
    setIsSubmitting(false);
    if (!response.ok) {
      setStatus({ message: "更新失敗，請確認暱稱已填寫。", tone: "error" });
      return;
    }
    setProfile((await response.json()) as MeResponse);
    setStatus({ message: "個人資料已更新。", tone: "success" });
  }

  const user = profile?.user;
  return (
    <section className="mx-auto max-w-3xl">
      <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">個人資料</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">管理你的校園身份</h1>
      <p className="mt-3 leading-7 text-slate-600">這些資料會用在商品頁與交易互動中，不會公開學校信箱。</p>
      {status ? <p className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${status.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"}`}>{status.message}</p> : null}
      <form className="mt-6 space-y-5 rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10" onSubmit={submit}>
        <div className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-600">
          學校信箱：<span className="font-bold text-slate-950">{user?.email ?? "載入中"}</span>
        </div>
        <div className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-600">
          學校：<span className="font-bold text-slate-950">{user?.school?.name ?? "校園"}</span>
        </div>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="nickname">
          暱稱
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="nickname" name="nickname" required type="text" defaultValue={user?.nickname ?? ""} />
        </label>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="department">
          系所
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="department" name="department" type="text" defaultValue={user?.department ?? ""} />
        </label>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="year">
          年級
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="year" min="1" name="year" type="number" defaultValue={user?.year ?? ""} />
        </label>
        <button className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">
          {isSubmitting ? "儲存中..." : "儲存個人資料"}
        </button>
      </form>
    </section>
  );
}
