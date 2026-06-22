import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import TransactionsPage from "./page";

describe("transactions page", () => {
  it("renders transaction actions without payment/refund UI", () => {
    render(<TransactionsPage />);

    expect(screen.getByRole("heading", { name: "管理面交進度" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "送出商品動作" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "確認完成" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "送出評價" })).toBeInTheDocument();
    expect(screen.queryByText(/付款|退款|押金|GPS|地址/u)).not.toBeInTheDocument();
  });
});
