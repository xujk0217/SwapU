"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { type FormEvent, type ReactElement, useEffect, useState } from "react";
import type { Category, Product } from "../product-types";

export function CreateProductForm(): ReactElement {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void fetch("/api/categories")
      .then((response) => (response.ok ? response.json() : []))
      .then((payload: Category[]) => setCategories(payload));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);
    const form = new FormData(event.currentTarget);
    const files = form.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
    if (files.length > 10) {
      setIsSubmitting(false);
      setStatus({ message: "最多只能上傳 10 張商品圖片。", tone: "error" });
      return;
    }
    const imageKeys: string[] = [];
    for (const file of files) {
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      const uploadResponse = await fetch("/api/upload/image?purpose=products", {
        method: "POST",
        body: uploadForm
      });
      if (!uploadResponse.ok) {
        setIsSubmitting(false);
        setStatus({ message: "圖片上傳失敗，請使用 5MB 以下的 JPG、PNG 或 WEBP。", tone: "error" });
        return;
      }
      const upload = (await uploadResponse.json()) as { key: string };
      imageKeys.push(upload.key);
    }
    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        price: form.get("price"),
        category: form.get("category"),
        imageKeys
      })
    });
    setIsSubmitting(false);
    if (!response.ok) {
      setStatus({ message: "刊登失敗，請確認已完成信箱驗證並填妥資料。", tone: "error" });
      return;
    }
    const product = (await response.json()) as Product;
    setStatus({ message: "刊登成功，正在前往商品頁。", tone: "success" });
    router.push(`/app/products/${product.id}`);
  }

  return (
    <form className="space-y-5 rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10" onSubmit={submit}>
      <label className="block text-sm font-semibold text-slate-800" htmlFor="title">
        商品名稱
        <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="title" name="title" required type="text" />
      </label>
      <label className="block text-sm font-semibold text-slate-800" htmlFor="category">
        分類
        <select className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="category" name="category" required>
          <option value="">選擇分類</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold text-slate-800" htmlFor="price">
        價格（新台幣）
        <input className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="price" min="0" name="price" required step="1" type="number" />
      </label>
      <label className="block text-sm font-semibold text-slate-800" htmlFor="description">
        商品描述
        <textarea className="mt-2 min-h-36 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3" id="description" name="description" required />
      </label>
      <label className="block text-sm font-semibold text-slate-800" htmlFor="images">
        商品圖片
        <input className="mt-2 w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3" id="images" multiple name="images" type="file" accept="image/jpeg,image/png,image/webp" />
        <span className="mt-2 block text-xs leading-5 text-slate-500">可上傳最多 10 張 JPG、PNG 或 WEBP 圖片，每張 5MB 以下。</span>
      </label>
      {status ? (
        <p className={`rounded-2xl border px-4 py-3 text-sm ${status.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"}`}>{status.message}</p>
      ) : null}
      <button className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">
        {isSubmitting ? "刊登中..." : "刊登商品"}
      </button>
    </form>
  );
}
