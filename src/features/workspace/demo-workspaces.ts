import { isNavigationGroup, modules, type Capability, type Destination, type ModuleId, type NavigationItem } from "./navigation";

export const demoUser = { id: "demo-operator", name: "Alex Morgan", initials: "AM" };

export type DemoWorkspace = {
  id: string;
  name: string;
  role: string;
  entitledModules: readonly ModuleId[];
  enabledModules: readonly ModuleId[];
  availableModules: readonly ModuleId[];
  capabilities: readonly Capability[];
  dataWorkspaceId?: string;
  assistant?: { entitled: boolean; enabled: boolean; userAllowed: boolean; userId?: string };
};

const allModules = Object.keys(modules) as ModuleId[];
const viewCapabilities = allModules.map((module): Capability => `${module}.view`);

const transport: DemoWorkspace = {
  id: "transport", name: "Demo Transport", role: "Company Owner",
  entitledModules: allModules, enabledModules: allModules, availableModules: allModules,
  capabilities: [...viewCapabilities, "orders.create", "dashboard.financials.view", "dashboard.activity.view"],
  assistant: { entitled: true, enabled: true, userAllowed: true },
};

export const demoWorkspaces: readonly DemoWorkspace[] = [
  transport,
  {
    id: "logistics", name: "Demo Logistics", role: "Operations Manager",
    entitledModules: allModules.filter((module) => module !== "finance"),
    enabledModules: allModules.filter((module) => module !== "reports"),
    availableModules: allModules.filter((module) => module !== "tracking"),
    capabilities: [...viewCapabilities, "dashboard.activity.view"],
    assistant: { entitled: true, enabled: false, userAllowed: true },
  },
  {
    id: "freight", name: "Demo Freight", role: "Dispatcher",
    entitledModules: allModules, enabledModules: allModules, availableModules: allModules,
    capabilities: ["dashboard.view", "orders.view", "orders.create", "dispatch.view", "drivers.view", "settings.view"],
    assistant: { entitled: false, enabled: true, userAllowed: true },
  },
  {
    ...transport,
    id: "transport-limited-ai", dataWorkspaceId: transport.id, name: "Demo Transport · Limited AI",
    assistant: { entitled: true, enabled: true, userAllowed: false, userId: "demo-limited-operator" },
  },
];

const defaultWorkspace = demoWorkspaces[0];

export function getDemoWorkspace(id: string | null) {
  return demoWorkspaces.find((workspace) => workspace.id === id) ?? defaultWorkspace;
}

export function isVisibleInDemo(destination: Destination, workspace: DemoWorkspace) {
  return destination.availability !== "unavailable"
    && workspace.availableModules.includes(destination.module)
    && workspace.entitledModules.includes(destination.module)
    && workspace.enabledModules.includes(destination.module)
    && workspace.capabilities.includes(destination.capability);
}

export function visibleNavigation(items: readonly NavigationItem[], workspace: DemoWorkspace): NavigationItem[] {
  return items.flatMap((item): NavigationItem[] => {
    if (!isNavigationGroup(item)) return isVisibleInDemo(item, workspace) ? [item] : [];

    const children = visibleNavigation(item.children, workspace);
    return children.length ? [{ ...item, children }] : [];
  });
}
