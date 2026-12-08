import type { Metadata } from "next";
import { dashboard } from "@/features/workspace/navigation";
import { WorkspacePlaceholder } from "@/features/workspace/workspace-page";

export const metadata: Metadata = { title: `${dashboard.label} | SumiTech TMS` };

export default function Page() {
  return <WorkspacePlaceholder destination={dashboard} />;
}
