import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SellerProfilePage from "./[id]/page";

const profilePayload = {
  user: {
    id: "seller-1",
    nickname: "北大同學",
    school: { id: "school-1", name: "國立臺北大學" },
    createdAt: "2026-01-01T00:00:00.000Z",
    reputation: { rating: 4.8, reviewCount: 3, tradeCount: 12, completionRate: 0.92 }
  }
};

const reviewsPayload = {
  data: [
    {
      id: "review-1",
      score: 5,
      comment: "面交很準時，商品狀況符合描述。",
      createdAt: "2026-01-02T00:00:00.000Z",
      reviewer: { id: "buyer-1", nickname: "買家同學" }
    }
  ],
  reputation: profilePayload.user.reputation
};

describe("seller profile page", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: string | URL | Request) => {
        const url = String(input);
        if (url.endsWith("/reviews")) {
          return Promise.resolve(new Response(JSON.stringify(reviewsPayload), { status: 200 }));
        }
        return Promise.resolve(new Response(JSON.stringify(profilePayload), { status: 200 }));
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders public seller reputation and reviews", async () => {
    render(await SellerProfilePage({ params: Promise.resolve({ id: "seller-1" }) }));

    expect(screen.getByRole("heading", { name: "校園賣家" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "北大同學" })).toBeInTheDocument());
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("面交很準時，商品狀況符合描述。")).toBeInTheDocument();
    expect(screen.queryByText(/付款|地址|GPS|押金|退款/u)).not.toBeInTheDocument();
  });
});
