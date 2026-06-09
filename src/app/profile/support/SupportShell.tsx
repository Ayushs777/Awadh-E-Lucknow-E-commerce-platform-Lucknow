"use client";

import { useState } from "react";
import { SupportUI } from "./SupportClerk";

export default function SupportShell() {
  const [isAdding, setIsAdding] = useState(false);
  const [newTicket, setNewTicket] = useState({ subject: "", message: "" });

  return (
    <SupportUI
      loading={false}
      tickets={[]}
      isAdding={isAdding}
      setIsAdding={setIsAdding}
      newTicket={newTicket}
      setNewTicket={setNewTicket}
    />
  );
}
