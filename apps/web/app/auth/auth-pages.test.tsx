import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import SignInPage from "./sign-in/page";
import SignUpPage from "./sign-up/page";
import VerifyPage from "./verify/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}));

describe("auth pages", () => {
  it("renders sign-in form", () => {
    render(<SignInPage />);

    expect(screen.getByRole("heading", { name: "回到你的校園交換圈" })).toBeInTheDocument();
    expect(screen.getByLabelText("學校信箱")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "登入" })).toBeInTheDocument();
  });

  it("renders sign-up form", () => {
    render(<SignUpPage />);

    expect(screen.getByRole("heading", { name: "建立你的校園交易身份" })).toBeInTheDocument();
    expect(screen.getByLabelText("顯示名稱")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "建立帳號" })).toBeInTheDocument();
  });

  it("renders verify form with email query", async () => {
    render(await VerifyPage({ searchParams: Promise.resolve({ email: "student@ntpu.edu.tw" }) }));

    expect(screen.getByRole("heading", { name: "確認你是校園裡的一員" })).toBeInTheDocument();
    expect(screen.getByDisplayValue("student@ntpu.edu.tw")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "完成驗證" })).toBeInTheDocument();
  });
});
