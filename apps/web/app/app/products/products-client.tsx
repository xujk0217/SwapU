"use client";

import React from "react";
import { type FormEvent, type ReactElement, useEffect, useState } from "react";
import { ProductCard } from "./product-card";
import type { Category, ProductSearchResponse } from "./product-types";

export function ProductsClient(): ReactElement {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductSearchResponse | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("載入商品中...");

  async function loadProducts(nextQuery = query, nextCategory = category) {
    setStatus("載入商品中...");
    const params = new URLSearchParams({ limit: "12" });
    if (nextQuery.trim()) params.set("query", nextQuery.trim());
    if (nextCategory) params.set("category", nextCategory);
    const response = await fetch(`/api/products?${params.toString()}`);
    if (!response.ok) {
      setStatus("暫時無法載入商品，請稍後再試。");
      return;
    }
    const payload = (await response.json()) as ProductSearchResponse;
    setProducts(payload);
    setStatus(payload.data.length === 0 ? "目前沒有符合條件的商品。" : "");
  }

  useEffect(() => {
    void Promise.all([
      fetch("/api/categories")
        .then((response) => (response.ok ? response.json() : []))
        .then((payload: Category[]) => setCategories(payload)),
      loadProducts("", "")
    ]);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadProducts(query, category);
  }

  return (
    <section>
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">商品瀏覽</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">找下一個校園好物</h1>
        <form className="mt-6 grid gap-3 md:grid-cols-[1fr_220px_auto]" onSubmit={submit}>
          <input
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15"
            name="query"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜尋教材、宿舍用品、電子產品"
            type="search"
            value={query}
          />
          <select
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15"
            name="category"
            onChange={(event) => setCategory(event.target.value)}
            value={category}
          >
            <option value="">全部分類</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <button className="rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white" type="submit">
            搜尋
          </button>
        </form>
      </div>
      {status ? <p className="mt-6 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products?.data.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
