"use client";

import React from "react";
import { type ReactElement, useEffect, useState } from "react";
import { FavoriteProductButton } from "./favorite-product-button";
import { StartChatButton } from "./start-chat-button";
import type { Product } from "../product-types";

export function ProductDetailClient({ id }: { id: string }): ReactElement {
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState("載入商品中...");

  useEffect(() => {
    void fetch(`/api/products/${id}`).then(async (response) => {
      if (!response.ok) {
        setStatus("找不到這個商品，或商品已下架。");
        return;
      }
      setProduct((await response.json()) as Product);
      setStatus("");
    });
  }, [id]);

  if (status) {
    return <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p>;
  }

  if (!product) {
    return <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">商品資料不存在。</p>;
  }

  const image = product.images[0]?.imageUrl;
  return (
    <article className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="flex min-h-96 items-center justify-center overflow-hidden rounded-[2rem] bg-slate-950 text-amber-100">
        {image ? <img alt={product.title} className="h-full w-full object-cover" src={image} /> : "尚無圖片"}
      </div>
      <section className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-7 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">{product.category}</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">{product.title}</h1>
        <p className="mt-4 text-3xl font-black">NT$ {product.price.toLocaleString("zh-TW")}</p>
        <p className="mt-5 whitespace-pre-wrap leading-7 text-slate-700">{product.description}</p>
        <dl className="mt-6 grid gap-3 text-sm text-slate-600">
          <div className="flex justify-between rounded-2xl bg-white px-4 py-3">
            <dt>學校</dt>
            <dd className="font-bold text-slate-950">{product.school?.name ?? "校園"}</dd>
          </div>
          <div className="flex justify-between rounded-2xl bg-white px-4 py-3">
            <dt>賣家</dt>
            <dd className="font-bold text-slate-950">
              {product.seller?.id ? (
                <a className="text-amber-700 hover:text-amber-800" href={`/app/users/${product.seller.id}`}>
                  {product.seller?.nickname ?? "同學"}
                </a>
              ) : (
                (product.seller?.nickname ?? "同學")
              )}
            </dd>
          </div>
        </dl>
        <FavoriteProductButton productId={product.id} />
        <StartChatButton productId={product.id} />
      </section>
    </article>
  );
}
