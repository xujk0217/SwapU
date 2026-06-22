import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCard } from "./product-card";
import NewProductPage from "./new/page";
import type { Product } from "./product-types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}));

const product: Product = {
  id: "product-1",
  title: "二手微積分課本",
  description: "保存良好，適合期中考前複習。",
  price: 350,
  category: "textbooks",
  status: "active",
  school: { id: "school-1", name: "國立臺北大學" },
  seller: { id: "seller-1", nickname: "北大同學" },
  images: []
};

describe("product UI", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id: "textbooks", label: "教材" }]), { status: 200 }))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders product cards without payment or address copy", () => {
    render(<ProductCard product={product} />);

    expect(screen.getByRole("heading", { name: "二手微積分課本" })).toBeInTheDocument();
    expect(screen.getByText("NT$ 350")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "查看詳情" })).toHaveAttribute("href", "/app/products/product-1");
    expect(screen.queryByText(/付款|地址|GPS|押金|退款/u)).not.toBeInTheDocument();
  });

  it("renders the create listing page", async () => {
    render(<NewProductPage />);

    expect(screen.getByRole("heading", { name: "把好物留在校園裡" })).toBeInTheDocument();
    expect(screen.getByLabelText("商品名稱")).toBeInTheDocument();
    expect(screen.getByLabelText(/商品圖片/u)).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    expect(screen.getByText("可上傳最多 10 張 JPG、PNG 或 WEBP 圖片，每張 5MB 以下。")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "刊登商品" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("option", { name: "教材" })).toBeInTheDocument());
  });
});
