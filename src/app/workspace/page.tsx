import type { Metadata } from "next";
import { dashboard } from "@/features/workspace/navigation";
import { Dashboard } from "@/features/dashboard/dashboard";

export const metadata: Metadata = { title: `${dashboard.label} | SumiTech TMS` };

export default function Page() {
  return <Dashboard />;
}
