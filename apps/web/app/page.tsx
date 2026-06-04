import { swapuPlaceholder } from "@swapu/shared";
import React from "react";
import type { ReactElement } from "react";

export default function HomePage(): ReactElement {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <section className="max-w-xl text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-sky-300">{swapuPlaceholder.locale}</p>
        <h1 className="mt-4 text-4xl font-semibold">SwapU</h1>
        <p className="mt-4 text-slate-300">台灣大學生二手交易與校園資源交換平台 scaffold。</p>
      </section>
    </main>
  );
}
