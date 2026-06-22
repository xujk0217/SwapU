import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FavoritesPage from "./page";

const favoritesPayload = {
  data: [
    {
      id: "favorite-1",
      type: "product",
      createdAt: "2026-01-01T00:00:00.000Z",
      product: {
        id: "product-1",
        title: "二手微積分課本",
        description: "保存良好。",
        price: 350,
        category: "textbooks",
        status: "active",
        school: { id: "school-1", name: "國立臺北大學" },
        seller: { id: "seller-1", nickname: "北大同學" },
        images: []
      }
    }
  ]
};

describe("favorites page", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(favoritesPayload), { status: 200 })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders favorite products", async () => {
    render(<FavoritesPage />);

    expect(screen.getByRole("heading", { name: "追蹤想買的商品與賣家" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "二手微積分課本" })).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "取消收藏" })).toBeInTheDocument();
    expect(screen.queryByText(/付款|地址|GPS|押金|退款/u)).not.toBeInTheDocument();
  });
});
