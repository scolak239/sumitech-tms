import {
  CalendarRange, ChartNoAxesCombined, CircleCheck, CircleX, ClipboardList, Clock3,
  ContactRound, CreditCard, Files, Handshake, LayoutDashboard, List, Plus,
  Radar, ReceiptText, Route, Settings, TrendingUp, Truck, UserRound, Users, Wallet,
  Wrench, type LucideIcon,
} from "lucide-react";

export const dashboardPath = "/workspace";

export const modules = {
  dashboard: "M02.5",
  orders: "M04",
  dispatch: "M05",
  tracking: "M10",
  fleet: "M06",
  drivers: "M06",
  employees: "a later milestone",
  partners: "M07",
  finance: "M08",
  documents: "M09",
  reports: "a later milestone",
  settings: "later account and company work",
} as const;

export type ModuleId = keyof typeof modules;
export type Capability = `${ModuleId}.view` | "orders.create" | "dashboard.financials.view" | "dashboard.activity.view";
export type WorkspacePath = typeof dashboardPath | `${typeof dashboardPath}/${string}`;
export type QuickActionId = "create-order" | "create-customer" | "create-partner" | "create-driver" | "create-employee"
  | "create-vehicle" | "create-trailer" | "create-invoice" | "create-expense" | "upload-document";

type NavigationLabel = { id: string; label: string; icon: LucideIcon; keywords?: readonly string[] };

export type Destination = NavigationLabel & {
  href: WorkspacePath;
  module: ModuleId;
  capability: Capability;
  availability: "preview" | "available" | "unavailable";
  description: string;
  synonyms?: readonly string[];
  suggestionPriority?: number;
  favoriteEligible: boolean;
  quickAction?: QuickActionId;
};

export type NavigationGroup = NavigationLabel & { children: readonly NavigationItem[] };
export type NavigationItem = Destination | NavigationGroup;

type PageDefinition = Omit<Destination, "availability" | "capability" | "favoriteEligible"> &
  Partial<Pick<Destination, "availability" | "capability" | "favoriteEligible">>;

function page(definition: PageDefinition): Destination {
  return {
    ...definition,
    capability: definition.capability ?? `${definition.module}.view`,
    availability: definition.availability ?? "preview",
    favoriteEligible: definition.favoriteEligible ?? true,
  };
}

export const dashboard = page({
  id: "dashboard", label: "Dashboard", href: dashboardPath, icon: LayoutDashboard,
  module: "dashboard", description: "An overview of activity across your workspace.", synonyms: ["Overview", "Home"], suggestionPriority: 3,
});

export const settings = page({
  id: "settings", label: "Settings", href: "/workspace/settings", icon: Settings,
  module: "settings", description: "Workspace and account settings.", synonyms: ["Preferences"],
});

export const navigation: readonly NavigationItem[] = [
  dashboard,
  {
    id: "operations", label: "Operations", icon: Route, children: [
      {
        id: "manage-orders", label: "Manage Orders", icon: ClipboardList, children: [
          page({
            id: "order-create", label: "Create Order", href: "/workspace/orders/create", icon: Plus,
            module: "orders", capability: "orders.create", description: "Start a new transport order.",
            synonyms: ["New order", "New load", "New shipment"], favoriteEligible: false, quickAction: "create-order",
          }),
          page({ id: "orders-all", label: "All Orders", href: "/workspace/orders", icon: List, module: "orders", description: "Browse permitted orders across all lifecycle statuses.", synonyms: ["Loads", "Transport orders"] }),
          page({ id: "orders-pending", label: "Pending Orders", href: "/workspace/orders/pending", icon: Clock3, module: "orders", description: "Review orders awaiting resource assignment, including orders planned in advance.", synonyms: ["Unassigned", "Waiting orders"], suggestionPriority: 1 }),
          page({ id: "orders-assigned", label: "Assigned Orders", href: "/workspace/orders/assigned", icon: Truck, module: "orders", description: "Review assigned and active transport orders.", synonyms: ["Active loads"] }),
          page({ id: "orders-completed", label: "Completed Orders", href: "/workspace/orders/completed", icon: CircleCheck, module: "orders", description: "Review completed transport orders.", synonyms: ["Delivered"] }),
          page({ id: "orders-cancelled", label: "Cancelled Orders", href: "/workspace/orders/cancelled", icon: CircleX, module: "orders", description: "Review cancelled transport orders.", synonyms: ["Canceled"] }),
        ],
      },
      page({ id: "dispatch", label: "Dispatch Board", href: "/workspace/dispatch", icon: CalendarRange, module: "dispatch", description: "Plan dispatch and coordinate transport assignments.", synonyms: ["Planning"], suggestionPriority: 2 }),
      page({ id: "tracking", label: "Live Tracking", href: "/workspace/tracking", icon: Radar, module: "tracking", description: "View transport progress when tracking integrations are available.", synonyms: ["GPS", "Vehicle position"] }),
    ],
  },
  {
    id: "fleet", label: "Fleet", icon: Truck, keywords: ["Equipment"], children: [
      page({ id: "vehicles", label: "Vehicles", href: "/workspace/fleet/vehicles", icon: Truck, module: "fleet", description: "Manage trucks and other fleet vehicles.", synonyms: ["Trucks", "Equipment"] }),
      page({ id: "trailers", label: "Trailers", href: "/workspace/fleet/trailers", icon: Truck, module: "fleet", description: "Manage trailers and their operating details." }),
      page({ id: "maintenance", label: "Maintenance", href: "/workspace/fleet/maintenance", icon: Wrench, module: "fleet", description: "Review fleet maintenance and equipment availability.", synonyms: ["Service"] }),
    ],
  },
  {
    id: "people", label: "People", icon: Users, children: [
      page({ id: "drivers", label: "Drivers", href: "/workspace/people/drivers", icon: UserRound, module: "drivers", description: "Manage driver records and operational availability." }),
      page({ id: "employees", label: "Employees", href: "/workspace/people/employees", icon: ContactRound, module: "employees", description: "View and manage employee records.", synonyms: ["Staff"] }),
    ],
  },
  {
    id: "business-partners", label: "Business Partners", icon: Handshake, children: [
      page({ id: "customers", label: "Customers", href: "/workspace/business-partners/customers", icon: Users, module: "partners", description: "Manage customer records.", synonyms: ["Clients"] }),
      page({ id: "partners", label: "Partners", href: "/workspace/business-partners/partners", icon: Handshake, module: "partners", description: "Manage transport and other business partners." }),
      page({ id: "contacts", label: "Contacts", href: "/workspace/business-partners/contacts", icon: ContactRound, module: "partners", description: "Find contact information for customers and partners." }),
    ],
  },
  {
    id: "finance", label: "Finance", icon: Wallet, keywords: ["Accounting"], children: [
      page({ id: "invoices", label: "Invoices", href: "/workspace/finance/invoices", icon: ReceiptText, module: "finance", description: "Review and manage transport invoices.", synonyms: ["Billing"] }),
      page({ id: "expenses", label: "Expenses", href: "/workspace/finance/expenses", icon: Wallet, module: "finance", description: "Review operational costs and expenses.", synonyms: ["Costs"] }),
      page({ id: "payments", label: "Payments", href: "/workspace/finance/payments", icon: CreditCard, module: "finance", description: "Review payment records and their statuses." }),
      page({ id: "profitability", label: "Profitability", href: "/workspace/finance/profitability", icon: TrendingUp, module: "finance", description: "Review financial performance across authorized transport activity.", synonyms: ["Profit"] }),
    ],
  },
  page({ id: "documents", label: "Documents", href: "/workspace/documents", icon: Files, module: "documents", description: "Find transport documents and compliance records.", synonyms: ["Paperwork"] }),
  page({ id: "reports", label: "Reports", href: "/workspace/reports", icon: ChartNoAxesCombined, module: "reports", description: "Review operational and business reporting.", synonyms: ["Analytics"] }),
  settings,
];

export function isNavigationGroup(item: NavigationItem): item is NavigationGroup {
  return "children" in item;
}

type DestinationEntry = { destination: Destination; ancestors: readonly NavigationLabel[] };

function indexDestinations(items: readonly NavigationItem[], ancestors: readonly NavigationLabel[] = []): DestinationEntry[] {
  return items.flatMap((item) => isNavigationGroup(item)
    ? indexDestinations(item.children, [...ancestors, item])
    : [{ destination: item, ancestors }]);
}

export const destinations = indexDestinations(navigation);
const destinationByPath = new Map<string, DestinationEntry>(
  destinations.map((entry) => [entry.destination.href, entry]),
);
const destinationById = new Map(destinations.map(({ destination }) => [destination.id, destination]));

export function getDestination(pathname: string) {
  return destinationByPath.get(pathname);
}

export function getDestinationById(id: string) {
  return destinationById.get(id);
}
