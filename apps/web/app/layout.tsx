import type { Metadata } from "next";
import React from "react";
import type { ReactElement, ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SwapU",
  description: "Taiwan university marketplace MVP scaffold"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>): ReactElement {
  return (
    <html lang="zh-Hant-TW">
      <body>{children}</body>
    </html>
  );
}
