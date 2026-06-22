import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NotificationsPage from "./page";

const payload = {
  data: [{ id: "notification-1", type: "chat_message", title: "新訊息", body: "同學傳來訊息", isRead: false, createdAt: "2026-01-01T00:00:00.000Z" }],
  nextCursor: null,
  unreadCount: 1
};

describe("notifications page", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders notifications", async () => {
    render(<NotificationsPage />);

    expect(screen.getByRole("heading", { name: "掌握交易與聊天更新" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "新訊息" })).toBeInTheDocument());
    expect(screen.getByText("同學傳來訊息")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "標記已讀" })).toBeInTheDocument();
  });
});
