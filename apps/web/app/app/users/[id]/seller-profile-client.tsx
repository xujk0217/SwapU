"use client";

import React from "react";
import { type ReactElement, useEffect, useState } from "react";

type PublicProfile = {
  user: {
    id: string;
    nickname: string;
    avatarUrl?: string | null;
    school?: { id: string; name: string };
    createdAt: string;
    reputation?: { rating: number | null; reviewCount: number; tradeCount: number; completionRate: number | null };
  };
};

type Review = {
  id: string;
  score: number;
  comment?: string | null;
  createdAt: string;
  reviewer?: { id: string; nickname: string; avatarUrl?: string | null };
};

type ReviewsResponse = { data: Review[]; reputation: PublicProfile["user"]["reputation"] };

export function SellerProfileClient({ userId }: { userId: string }): ReactElement {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [status, setStatus] = useState("載入賣家資料中...");

  useEffect(() => {
    void Promise.all([
      fetch(`/api/users/${userId}`).then(async (response) => {
        if (!response.ok) throw new Error("profile");
        setProfile((await response.json()) as PublicProfile);
      }),
      fetch(`/api/users/${userId}/reviews`).then(async (response) => {
        if (!response.ok) throw new Error("reviews");
        const payload = (await response.json()) as ReviewsResponse;
        setReviews(payload.data);
      })
    ])
      .then(() => setStatus(""))
      .catch(() => setStatus("無法載入賣家資料，請稍後再試。"));
  }, [userId]);

  const user = profile?.user;
  const reputation = user?.reputation;
  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">賣家資料</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">{user?.nickname ?? "校園賣家"}</h1>
        <p className="mt-3 leading-7 text-slate-600">{user?.school?.name ?? "校園"}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white px-4 py-3">
            <p className="text-xs font-bold text-slate-500">評分</p>
            <p className="mt-1 text-2xl font-black">{reputation?.rating ?? "尚無"}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3">
            <p className="text-xs font-bold text-slate-500">評價數</p>
            <p className="mt-1 text-2xl font-black">{reputation?.reviewCount ?? 0}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3">
            <p className="text-xs font-bold text-slate-500">完成交易</p>
            <p className="mt-1 text-2xl font-black">{reputation?.tradeCount ?? 0}</p>
          </div>
        </div>
      </div>
      {status ? <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
      <div className="space-y-4">
        <h2 className="text-2xl font-black tracking-tight">收到的評價</h2>
        {reviews.length === 0 && !status ? <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">目前沒有評價。</p> : null}
        {reviews.map((review) => (
          <article key={review.id} className="rounded-3xl border border-slate-900/10 bg-[#fffaf1] p-5 shadow-lg shadow-amber-900/5">
            <p className="text-sm font-bold text-amber-700">{review.score} / 5 分</p>
            <p className="mt-2 text-slate-700">{review.comment ?? "沒有留下文字評語。"}</p>
            <p className="mt-3 text-xs font-semibold text-slate-500">評價者：{review.reviewer?.nickname ?? "同學"}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
