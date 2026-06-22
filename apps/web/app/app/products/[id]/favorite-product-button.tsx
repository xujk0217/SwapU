"use client";

import React from "react";
import { type ReactElement, useState } from "react";

export function FavoriteProductButton({ productId }: { productId: string }): ReactElement {
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function favorite() {
    setIsSubmitting(true);
    setStatus("");
    const response = await fetch(`/api/favorites/products/${productId}`, { method: "POST" });
    setIsSubmitting(false);
    setStatus(response.ok ? "已加入收藏。" : "收藏失敗，請確認已登入且完成信箱驗證。");
  }

  return (
    <div className="mt-6">
      <button className="w-full rounded-2xl bg-amber-500 px-5 py-3 font-black text-slate-950 disabled:opacity-60" disabled={isSubmitting} onClick={() => void favorite()} type="button">
        {isSubmitting ? "收藏中..." : "收藏商品"}
      </button>
      {status ? <p className="mt-3 text-sm font-semibold text-slate-600">{status}</p> : null}
    </div>
  );
}
