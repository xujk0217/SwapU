import Link from "next/link";
import React from "react";
import type { ReactElement } from "react";
import type { Product } from "./product-types";

export function ProductCard({ product }: { product: Product }): ReactElement {
  const image = product.images[0]?.imageUrl;
  return (
    <article className="overflow-hidden rounded-3xl border border-slate-900/10 bg-[#fffaf1] shadow-lg shadow-amber-900/5">
      <div className="flex h-44 items-center justify-center bg-slate-950 text-sm font-bold text-amber-100">
        {image ? <img alt={product.title} className="h-full w-full object-cover" src={image} /> : "尚無圖片"}
      </div>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-700">{product.category}</p>
        <h2 className="mt-2 line-clamp-2 text-xl font-black tracking-tight">{product.title}</h2>
        <p className="mt-2 text-2xl font-black text-slate-950">NT$ {product.price.toLocaleString("zh-TW")}</p>
        <p className="mt-3 text-sm text-slate-600">{product.school?.name ?? "校園"}</p>
        <Link className="mt-5 inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white" href={`/app/products/${product.id}`}>
          查看詳情
        </Link>
      </div>
    </article>
  );
}
