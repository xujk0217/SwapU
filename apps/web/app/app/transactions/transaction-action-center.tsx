"use client";

import React from "react";
import { type FormEvent, type ReactElement, useState } from "react";

type Status = { message: string; tone: "success" | "error" } | null;

export function TransactionActionCenter(): ReactElement {
  const [status, setStatus] = useState<Status>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function post(path: string, body?: Record<string, unknown>) {
    setIsSubmitting(true);
    setStatus(null);
    const response = await fetch(path, {
      method: "POST",
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    setIsSubmitting(false);
    setStatus(response.ok ? { message: "操作已送出。", tone: "success" } : { message: "操作失敗，請確認你有權限且狀態正確。", tone: "error" });
  }

  function handleProductAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const productId = String(form.get("productId") ?? "").trim();
    const action = String(form.get("action") ?? "");
    const buyerId = String(form.get("buyerId") ?? "").trim();
    if (!productId || !action) return;
    const body = action === "reserve" ? { buyerId } : action === "sell" && buyerId ? { buyerId } : undefined;
    void post(`/api/products/${productId}/${action}`, body);
  }

  function handleTransactionAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const transactionId = String(form.get("transactionId") ?? "").trim();
    if (!transactionId) return;
    void post(`/api/transactions/${transactionId}/complete`);
  }

  function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const transactionId = String(form.get("reviewTransactionId") ?? "").trim();
    const score = Number(form.get("score") ?? 5);
    const comment = String(form.get("comment") ?? "").trim();
    if (!transactionId) return;
    void post(`/api/transactions/${transactionId}/reviews`, { score, comment });
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">交易</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">管理面交進度</h1>
        <p className="mt-3 leading-7 text-slate-600">MVP 只處理保留、售出、完成與評價，聚焦同學之間的面交進度紀錄。</p>
      </div>
      {status ? <p className={`rounded-2xl border px-4 py-3 text-sm ${status.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"}`}>{status.message}</p> : null}
      <form className="grid gap-4 rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-lg shadow-amber-900/5 md:grid-cols-2" onSubmit={handleProductAction}>
        <h2 className="text-2xl font-black md:col-span-2">商品狀態</h2>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="productId">
          商品 ID
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="productId" name="productId" required type="text" />
        </label>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="buyerId">
          買家 ID（保留或售出時使用）
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="buyerId" name="buyerId" type="text" />
        </label>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="action">
          動作
          <select className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="action" name="action" required>
            <option value="reserve">保留給買家</option>
            <option value="unreserve">取消保留</option>
            <option value="sell">標記售出</option>
          </select>
        </label>
        <button className="self-end rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">送出商品動作</button>
      </form>
      <form className="grid gap-4 rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-lg shadow-amber-900/5 md:grid-cols-[1fr_auto]" onSubmit={handleTransactionAction}>
        <h2 className="text-2xl font-black md:col-span-2">買家確認完成</h2>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="transactionId">
          交易 ID
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="transactionId" name="transactionId" required type="text" />
        </label>
        <button className="self-end rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">確認完成</button>
      </form>
      <form className="grid gap-4 rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-lg shadow-amber-900/5 md:grid-cols-2" onSubmit={handleReview}>
        <h2 className="text-2xl font-black md:col-span-2">留下評價</h2>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="reviewTransactionId">
          交易 ID
          <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="reviewTransactionId" name="reviewTransactionId" required type="text" />
        </label>
        <label className="block text-sm font-semibold text-slate-800" htmlFor="score">
          評分
          <select className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="score" name="score" required>
            <option value="5">5 分</option>
            <option value="4">4 分</option>
            <option value="3">3 分</option>
            <option value="2">2 分</option>
            <option value="1">1 分</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-800 md:col-span-2" htmlFor="comment">
          評語
          <textarea className="mt-2 min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="comment" name="comment" />
        </label>
        <button className="rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">送出評價</button>
      </form>
    </section>
  );
}
