import { WorkspaceUnavailable } from "@/features/workspace/workspace-page";

export default function NotFound() {
  return <WorkspaceUnavailable title="Page not found" description="This destination could not be found in the workspace." />;
}
