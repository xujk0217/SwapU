import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../app-shell";
import { ProductsClient } from "./products-client";

export default function ProductsPage(): ReactElement {
  return (
    <AppShell>
      <ProductsClient />
    </AppShell>
  );
}
