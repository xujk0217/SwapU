"use client";

import Link from "next/link";
import React from "react";
import { type ReactElement, useEffect, useState } from "react";
import type { ChatSummary } from "./chat-types";

export function ChatsClient(): ReactElement {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [status, setStatus] = useState("載入聊天室中...");

  useEffect(() => {
    void fetch("/api/chats").then(async (response) => {
      if (!response.ok) {
        setStatus("無法載入聊天室，請重新登入並確認已完成信箱驗證。");
        return;
      }
      const payload = (await response.json()) as ChatSummary[];
      setChats(payload);
      setStatus(payload.length === 0 ? "目前還沒有聊天室。你可以從商品頁開始與賣家聯絡。" : "");
    });
  }, []);

  return (
    <section>
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">聊天</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">與同學確認交易細節</h1>
        <p className="mt-3 leading-7 text-slate-600">MVP 先提供文字訊息與商品卡片脈絡，圖片與即時 Socket 狀態會在後續切片補上。</p>
      </div>
      {status ? <p className="mt-6 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
      <div className="mt-6 grid gap-4">
        {chats.map((chat) => (
          <Link key={chat.id} className="rounded-3xl border border-slate-900/10 bg-[#fffaf1] p-5 shadow-lg shadow-amber-900/5" href={`/app/chats/${chat.id}`}>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-700">{chat.status}</p>
            <h2 className="mt-2 text-xl font-black tracking-tight">{chat.product?.title ?? "商品聊天室"}</h2>
            <p className="mt-2 text-sm text-slate-600">{chat.lastMessage?.content ?? "尚無訊息"}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
