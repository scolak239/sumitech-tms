"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { demoUser } from "./demo-workspaces";
import { resolveWorkspaceEntry } from "./personalization";
import { getActiveDemoWorkspace, personalPreferenceStore, useDemoWorkspace, usePersonalPreferences } from "./preferences";

export function WorkspaceEntry() {
  const [workspace] = useDemoWorkspace();
  const { landingId } = usePersonalPreferences(workspace.id);
  const href = resolveWorkspaceEntry(workspace, landingId);
  const router = useRouter();

  return (
    <Link href={href} className={buttonVariants()} onNavigate={(event) => {
      const active = getActiveDemoWorkspace();
      const preferences = personalPreferenceStore(demoUser.id, active.id).getSnapshot();
      const target = resolveWorkspaceEntry(active, preferences.landingId);
      if (target !== href) {
        event.preventDefault();
        router.push(target);
      }
    }}>
      Open workspace <ArrowRight aria-hidden="true" />
    </Link>
  );
}
