import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../app-shell";
import { NotificationsClient } from "./notifications-client";

export default function NotificationsPage(): ReactElement {
  return (
    <AppShell>
      <NotificationsClient />
    </AppShell>
  );
}
