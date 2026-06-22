"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { type ReactElement, useState } from "react";

export function StartChatButton({ productId }: { productId: string }): ReactElement {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function startChat() {
    setIsSubmitting(true);
    setStatus("");
    const response = await fetch("/api/chats", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId })
    });
    setIsSubmitting(false);
    if (!response.ok) {
      setStatus("建立聊天室失敗，請確認已登入且完成信箱驗證。");
      return;
    }
    const chat = (await response.json()) as { id: string };
    router.push(`/app/chats/${chat.id}`);
  }

  return (
    <div className="mt-3">
      <button className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-black text-white disabled:opacity-60" disabled={isSubmitting} onClick={() => void startChat()} type="button">
        {isSubmitting ? "建立聊天室中..." : "聯絡賣家"}
      </button>
      {status ? <p className="mt-3 text-sm font-semibold text-slate-600">{status}</p> : null}
    </div>
  );
}
