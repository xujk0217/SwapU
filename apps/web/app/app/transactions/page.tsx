import React from "react";
import type { ReactElement } from "react";
import { AppShell } from "../app-shell";
import { TransactionActionCenter } from "./transaction-action-center";

export default function TransactionsPage(): ReactElement {
  return (
    <AppShell>
      <TransactionActionCenter />
    </AppShell>
  );
}
