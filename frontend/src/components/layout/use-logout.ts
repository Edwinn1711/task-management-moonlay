"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { api, errorMessage } from "@/lib/api";

export function useLogout() {
  const showToast = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await api("/auth/logout", { method: "POST" });
      // A full page load also clears everything the previous user had open.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    } catch (error) {
      setLoggingOut(false);
      showToast("error", errorMessage(error));
    }
  }

  return { logout, loggingOut };
}
