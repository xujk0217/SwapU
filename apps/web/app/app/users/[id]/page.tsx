import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../../app-shell";
import { SellerProfileClient } from "./seller-profile-client";

type SellerProfilePageProps = { params: Promise<{ id: string }> };

export default async function SellerProfilePage({ params }: SellerProfilePageProps): Promise<ReactElement> {
  const { id } = await params;
  return (
    <AppShell>
      <SellerProfileClient userId={id} />
    </AppShell>
  );
}
