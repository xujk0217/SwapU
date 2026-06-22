import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../../app-shell";
import { ChatRoomClient } from "./chat-room-client";

type ChatRoomPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ChatRoomPage({ params }: ChatRoomPageProps): Promise<ReactElement> {
  const { id } = await params;
  return (
    <AppShell>
      <ChatRoomClient chatId={id} />
    </AppShell>
  );
}
