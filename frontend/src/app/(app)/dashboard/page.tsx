import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/dashboard";
import { getCurrentUser } from "@/lib/backend";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  // Without a user the layout is already on its way to the sign-in page.
  return user && <Dashboard userName={user.name} />;
}
