import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../../app-shell";
import { CreateProductForm } from "./create-product-form";

export default function NewProductPage(): ReactElement {
  return (
    <AppShell>
      <section className="mx-auto max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">刊登商品</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">把好物留在校園裡</h1>
        <p className="mt-3 leading-7 text-slate-600">填寫基本資訊後，同校與鄰近學校的同學就能在市集中找到它。</p>
        <div className="mt-6">
          <CreateProductForm />
        </div>
      </section>
    </AppShell>
  );
}
