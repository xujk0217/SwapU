"use client";

import React from "react";
import { type ReactElement, useEffect, useState } from "react";

type Notification = { id: string; type: string; title: string; body: string; isRead: boolean; createdAt: string };
type NotificationsResponse = { data: Notification[]; nextCursor: string | null; unreadCount: number };

export function NotificationsClient(): ReactElement {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [status, setStatus] = useState("載入通知中...");
  const [unreadCount, setUnreadCount] = useState(0);

  async function loadNotifications() {
    setStatus("載入通知中...");
    const response = await fetch("/api/notifications?limit=20");
    if (!response.ok) {
      setStatus("無法載入通知，請重新登入。");
      return;
    }
    const payload = (await response.json()) as NotificationsResponse;
    setNotifications(payload.data);
    setUnreadCount(payload.unreadCount);
    setStatus(payload.data.length === 0 ? "目前沒有通知。" : "");
  }

  useEffect(() => {
    void loadNotifications();
  }, []);

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    await loadNotifications();
  }

  return (
    <section>
      <div className="rounded-[2rem] border border-slate-900/10 bg-[#fffaf1] p-6 shadow-xl shadow-amber-900/10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-amber-700">通知</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">掌握交易與聊天更新</h1>
        <p className="mt-3 leading-7 text-slate-600">未讀通知：{unreadCount} 則。這裡顯示聊天、售出、完成交易、評價與檢舉處理更新。</p>
      </div>
      {status ? <p className="mt-6 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-600">{status}</p> : null}
      <div className="mt-6 space-y-4">
        {notifications.map((notification) => (
          <article key={notification.id} className="rounded-3xl border border-slate-900/10 bg-[#fffaf1] p-5 shadow-lg shadow-amber-900/5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-700">{notification.type}</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{notification.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{notification.body}</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">{notification.isRead ? "已讀" : "未讀"}</span>
            </div>
            {!notification.isRead ? (
              <button className="mt-4 rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white" onClick={() => void markRead(notification.id)} type="button">
                標記已讀
              </button>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
