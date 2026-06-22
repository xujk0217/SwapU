import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../app-shell";
import { ProfileClient } from "./profile-client";

export default function ProfilePage(): ReactElement {
  return (
    <AppShell>
      <ProfileClient />
    </AppShell>
  );
}
