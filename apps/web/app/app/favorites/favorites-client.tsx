"use client";

import Link from "next/link";
import React from "react";
import { type ReactElement, useEffect, useState } from "react";
import { ProductCard } from "../products/product-card";
import type { Product } from "../products/product-types";

type Favorite = {
  id: string;
  type: "product" | "seller";
  createdAt: string;
  product?: Product;
  seller?: { id: string; nickname: string; avatarUrl?: string | null; school?: { id: string; name: string } };
};

type FavoritesResponse = { data: Favorite[] };

export function FavoritesClient(): ReactElement {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [status, setStatus] = useState("載入收藏中...");

  async function loadFavorites() {
    setStatus("載入收藏中...");
    const response = await fetch("/api/favorites");
    if (!response.ok) {
      setStatus("無法載入收藏，請重新登入並確認已完成信箱驗證。");
      return;
    }
    const payload = (await response.json()) as FavoritesResponse;
    setFavorites(payload.data);
    setStatus(payload.data.length === 0 ? "目前還沒有收藏。" : "");
  }

  useEffect(() => {
    void loadFavorites();
  }, []);

  async function removeFavorite(favorite: Favorite) {
    const path = favorite.type === "product" && favorite.product ? `/api/favorites/products/${favorite.product.id}` : favorite.seller ? `/api/favorites/sellers/${favorite.seller.id}` : null;
    if (!path) return;
    await fetch(path, { method: "DELETE" });
    await loadFavorites();
  }

  return (
    <section>
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">收藏</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">追蹤想買的商品與賣家</h1>
        <p className="mt-3 leading-7 text-slate-600">收藏清單會保留你感興趣的校園好物，方便之後回來查看。</p>
      </div>
      {status ? <p className="mt-6 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((favorite) =>
          favorite.product ? (
            <div key={favorite.id} className="space-y-3">
              <ProductCard product={favorite.product} />
              <button className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700" onClick={() => void removeFavorite(favorite)} type="button">
                取消收藏
              </button>
            </div>
          ) : favorite.seller ? (
            <article key={favorite.id} className="rounded-3xl border border-slate-900/10 bg-[#fffaf1] p-5 shadow-lg shadow-amber-900/5">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-700">賣家</p>
              <h2 className="mt-2 text-xl font-black tracking-tight">{favorite.seller.nickname}</h2>
              <p className="mt-2 text-sm text-slate-600">{favorite.seller.school?.name ?? "校園"}</p>
              <div className="mt-5 flex gap-3">
                <Link className="rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white" href={`/app/users/${favorite.seller.id}`}>
                  查看賣家
                </Link>
                <button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700" onClick={() => void removeFavorite(favorite)} type="button">
                  取消收藏
                </button>
              </div>
            </article>
          ) : null
        )}
      </div>
    </section>
  );
}
