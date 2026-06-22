import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../../app-shell";
import { ProductDetailClient } from "./product-detail-client";

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({ params }: ProductDetailPageProps): Promise<ReactElement> {
  const { id } = await params;
  return (
    <AppShell>
      <ProductDetailClient id={id} />
    </AppShell>
  );
}
