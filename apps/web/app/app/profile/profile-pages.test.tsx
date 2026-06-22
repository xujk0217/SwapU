import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProfilePage from "./page";

const profilePayload = {
  user: {
    id: "user-1",
    email: "student@ntpu.edu.tw",
    nickname: "北大同學",
    school: { id: "school-1", name: "國立臺北大學" },
    year: 3,
    department: "資訊工程學系",
    isVerified: true,
    isAdmin: false,
    isBlocked: false
  }
};

describe("profile page", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(profilePayload), { status: 200 })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders editable profile fields without exposing restricted scope copy", async () => {
    render(<ProfilePage />);

    expect(screen.getByRole("heading", { name: "管理你的校園身份" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByDisplayValue("北大同學")).toBeInTheDocument());
    expect(screen.getByText(/student@ntpu.edu.tw/u)).toBeInTheDocument();
    expect(screen.getByDisplayValue("資訊工程學系")).toBeInTheDocument();
    expect(screen.queryByText(/付款|地址|GPS|押金|退款/u)).not.toBeInTheDocument();
  });
});
