"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export default function ErrorPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <Message
        icon={CloudOff}
        title="TaskFlow can't load"
        description="The server did not respond. Check that the backend is running, then try again."
      >
        <Button onClick={() => window.location.reload()}>Try again</Button>
      </Message>
    </main>
  );
}
