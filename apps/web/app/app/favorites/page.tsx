import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../app-shell";
import { FavoritesClient } from "./favorites-client";

export default function FavoritesPage(): ReactElement {
  return (
    <AppShell>
      <FavoritesClient />
    </AppShell>
  );
}
