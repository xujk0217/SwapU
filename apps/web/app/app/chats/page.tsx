import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../app-shell";
import { ChatsClient } from "./chats-client";

export default function ChatsPage(): ReactElement {
  return (
    <AppShell>
      <ChatsClient />
    </AppShell>
  );
}
