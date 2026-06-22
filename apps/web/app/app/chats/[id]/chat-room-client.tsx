"use client";

import React from "react";
import { type FormEvent, type ReactElement, useEffect, useState } from "react";
import type { ChatMessage, ChatMessagesResponse } from "../chat-types";

export function ChatRoomClient({ chatId }: { chatId: string }): ReactElement {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState("載入訊息中...");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadMessages() {
    const response = await fetch(`/api/chats/${chatId}/messages?limit=30`);
    if (!response.ok) {
      setStatus("無法載入訊息，請確認你是聊天室成員。");
      return;
    }
    const payload = (await response.json()) as ChatMessagesResponse;
    setMessages([...payload.data].reverse());
    setStatus(payload.data.length === 0 ? "還沒有訊息，先打聲招呼吧。" : "");
  }

  useEffect(() => {
    void loadMessages();
  }, [chatId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const content = String(form.get("content") ?? "").trim();
    if (!content) return;
    setIsSubmitting(true);
    const response = await fetch(`/api/chats/${chatId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "text", content })
    });
    setIsSubmitting(false);
    if (!response.ok) {
      setStatus("訊息送出失敗，請稍後再試。");
      return;
    }
    event.currentTarget.reset();
    await loadMessages();
  }

  return (
    <section className="mx-auto max-w-3xl">
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">聊天室</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">確認商品與面交細節</h1>
      </div>
      {status ? <p className="mt-6 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
      <div className="mt-6 space-y-3 rounded-[2rem] border border-slate-900/10 bg-white/70 p-4">
        {messages.map((message) => (
          <article key={message.id} className="rounded-2xl bg-[#fffaf1] px-4 py-3 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">{message.type}</p>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">{message.content}</p>
          </article>
        ))}
      </div>
      <form className="mt-5 flex gap-3" onSubmit={submit}>
        <label className="sr-only" htmlFor="content">
          訊息內容
        </label>
        <input className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3" id="content" name="content" placeholder="輸入訊息" required type="text" />
        <button className="rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">
          {isSubmitting ? "送出中..." : "送出"}
        </button>
      </form>
    </section>
  );
}
