import { demoUser } from "../workspace/demo-workspaces";
import type { DashboardFixtures, Lifecycle, Order, ResourceKind, Stop, StopKind } from "./model";

const at = (day: number, time: string) => `2026-12-${String(day).padStart(2, "0")}T${time}:00+01:00`;
const operator = { kind: "user", name: demoUser.name } as const;
const alertSystem = { kind: "system", name: "Operational alerts" } as const;

function stop(kind: StopKind, place: string, day: number, time: string, details?: Pick<Stop, "arrivedAt" | "departedAt" | "estimate">): Stop {
  return { kind, place, scheduledAt: at(day, time), ...details };
}

function estimate(time: string, updated: string, source: NonNullable<Stop["estimate"]>["source"] = "Driver report") {
  return { estimate: { at: at(8, time), updatedAt: at(8, updated), source } };
}

function order(
  id: string, customer: string, lifecycle: Lifecycle, pickup: Stop, delivery: Stop,
  details: Partial<Pick<Order, "assignment" | "trailerRequired" | "completedAt" | "cancelledAt">> = {},
): Order {
  return { id, customer, lifecycle, stops: [pickup, delivery], assignment: {}, trailerRequired: true, ...details };
}

function resources(kind: ResourceKind, labels: readonly string[], blockedIndex = -1): DashboardFixtures["resources"] {
  return labels.map((label, index) => ({ id: `${kind}-${index + 1}`, label, kind, blocked: index === blockedIndex }));
}

const transport: DashboardFixtures = {
  orders: [
    order("DT-1042", "Alder Foods", "in-route", stop("pickup", "Graz", 8, "12:00", estimate("12:05", "09:40")), stop("delivery", "Zagreb", 8, "16:00"),
      { assignment: { driver: "driver-1", truck: "truck-1", trailer: "trailer-1" } }),
    order("DT-1043", "Northline Parts", "in-transit", stop("pickup", "Koper", 3, "14:00", { arrivedAt: at(3, "14:05"), departedAt: at(3, "15:00") }), stop("delivery", "Vienna", 7, "15:00", estimate("12:40", "09:50")),
      { assignment: { driver: "driver-2", truck: "truck-2", trailer: "trailer-2" } }),
    order("DT-1044", "Juniper Home", "pending", stop("pickup", "Ljubljana", 8, "11:45"), stop("delivery", "Trieste", 8, "17:15")),
    order("DT-1045", "Elm Medical", "in-route", stop("pickup", "Celje", 8, "14:15", estimate("13:50", "09:42", "Dispatcher estimate")), stop("delivery", "Maribor", 8, "16:45"),
      { trailerRequired: false, assignment: { driver: "driver-3", truck: "truck-3" } }),
    order("DT-1046", "Stonebridge Tools", "departed-from-pickup", stop("pickup", "Maribor", 8, "09:00", { arrivedAt: at(8, "08:55"), departedAt: at(8, "09:35") }), stop("delivery", "Linz", 9, "08:30",
      { estimate: { at: at(9, "08:50"), updatedAt: at(8, "07:30"), source: "Driver report" } }),
      { assignment: { driver: "driver-4", truck: "truck-4", trailer: "trailer-3" } }),
    order("DT-1047", "Briar Retail", "completed", stop("pickup", "Villach", 7, "14:20", { arrivedAt: at(7, "14:18") }), stop("delivery", "Graz", 8, "08:30", { arrivedAt: at(8, "08:24") }),
      { completedAt: at(8, "08:50"), assignment: { driver: "driver-1", truck: "truck-1", trailer: "trailer-1" } }),
    order("DT-1048", "Pine Paper", "completed", stop("pickup", "Zagreb", 7, "08:00", { arrivedAt: at(7, "08:15") }), stop("delivery", "Celje", 7, "15:30", { arrivedAt: at(7, "16:05") }),
      { completedAt: at(7, "16:50"), assignment: { driver: "driver-3", truck: "truck-3" }, trailerRequired: false }),
    order("DT-1049", "Willow Supply", "cancelled", stop("pickup", "Bled", 8, "13:30"), stop("delivery", "Kranj", 8, "15:00"), { cancelledAt: at(8, "08:20") }),
    order("DT-1050", "Cedar Glass", "cancelled", stop("pickup", "Koper", 4, "11:00"), stop("delivery", "Celje", 4, "17:00"), { cancelledAt: at(3, "16:05") }),
    {
      id: "DT-1051",
      customer: "Harbor Packaging",
      lifecycle: "departed-empty",
      stops: [
        stop("pickup", "Trieste", 7, "09:00", { arrivedAt: at(7, "09:35"), departedAt: at(7, "10:20") }),
        stop("delivery", "Ljubljana", 8, "07:15", { arrivedAt: at(8, "07:25"), departedAt: at(8, "08:00") }),
        stop("delivery", "Celje", 9, "11:00"),
      ],
      assignment: { driver: "driver-5", truck: "truck-5", trailer: "trailer-4" },
      trailerRequired: true,
    },
    order("DT-1052", "Birch Industries", "pending", stop("pickup", "Linz", 18, "09:30"), stop("delivery", "Graz", 18, "14:00")),
    order("DT-1039", "Fable Books", "completed", stop("pickup", "Celje", 2, "08:30", { arrivedAt: at(2, "08:30") }), stop("delivery", "Bled", 2, "13:00", { arrivedAt: at(2, "13:05") }),
      { completedAt: at(2, "14:00"), assignment: { driver: "driver-5", truck: "truck-5", trailer: "trailer-4" } }),
    order("DT-1053", "Fern Leisure", "draft", stop("pickup", "Nova Gorica", 8, "12:00"), stop("delivery", "Maribor", 9, "10:00")),
  ],
  resources: [
    ...resources("truck", ["Truck 12", "Truck 14", "Rigid 04", "Truck 21", "Truck 23", "Truck 25", "Truck 28", "Truck 39"], 7),
    ...resources("trailer", ["Trailer 07", "Trailer 12", "Trailer 15", "Trailer 21", "Trailer 23", "Trailer 29"], 5),
    ...resources("driver", ["Luka Vidmar", "Nina Novak", "Eva Marin", "Marko Kos", "Maja Petek", "Jan Turk", "Tina Kralj", "Sara Zajc"], 7),
  ],
  alerts: [
    { id: "dt-a1", orderId: "DT-1043", description: "Delivery ETA is later than the Vienna appointment", severity: "critical", scope: "orders" },
    { id: "dt-a2", orderId: "DT-1044", description: "No truck assigned for pickup", severity: "attention", scope: "truck" },
    { id: "dt-a3", orderId: "DT-1046", description: "Delivery ETA is stale and needs an update", severity: "attention", scope: "orders" },
    { id: "dt-a4", orderId: "DT-1046", description: "Latest GPS location is stale", severity: "information", scope: "tracking" },
    { id: "dt-a5", orderId: "DT-1051", description: "Pickup arrival was 35 min after the appointment", severity: "attention", scope: "orders" },
    { id: "dt-a6", orderId: "DT-1051", description: "Missing required Partial POD", severity: "attention", scope: "documents" },
    { id: "dt-a7", orderId: "DT-1042", description: "Driver acknowledgment of dispatch instructions is pending", severity: "information", scope: "dispatch" },
    { id: "dt-a8", orderId: "DT-1048", description: "Delivery arrival was 35 min after the appointment", severity: "attention", scope: "orders" },
  ],
  activity: [
    { id: "dt-e1", orderId: "DT-1043", recordedAt: at(8, "09:50"), description: "Delivery estimate updated", scope: "orders", actor: operator },
    { id: "dt-e2", orderId: "DT-1042", recordedAt: at(8, "09:35"), description: "Dispatch instructions sent", scope: "dispatch", actor: operator },
    { id: "dt-e3", orderId: "DT-1047", recordedAt: at(8, "08:50"), description: "Order completed", scope: "orders", actor: operator },
    { id: "dt-e4", orderId: "DT-1049", recordedAt: at(8, "08:20"), description: "Order cancelled", scope: "orders", actor: operator },
    { id: "dt-e5", orderId: "DT-1048", recordedAt: at(7, "16:45"), description: "Final POD received", scope: "documents", actor: operator },
    { id: "dt-e6", orderId: "DT-1046", recordedAt: at(8, "09:45"), actualAt: at(8, "09:35"), description: "Departed from pickup in Maribor", scope: "orders", actor: operator },
    { id: "dt-e7", orderId: "DT-1043", recordedAt: at(3, "15:10"), actualAt: at(3, "15:00"), description: "Departed from pickup in Koper", scope: "orders", actor: operator },
    { id: "dt-e8", orderId: "DT-1043", recordedAt: at(3, "15:10"), actualAt: at(3, "15:00"), description: "Transit started", scope: "orders", actor: operator },
    { id: "dt-e9", orderId: "DT-1051", recordedAt: at(8, "08:15"), actualAt: at(8, "07:55"), description: "Loaded trailer handed over in Ljubljana", scope: "trailer", actor: operator },
    { id: "dt-e10", orderId: "DT-1051", recordedAt: at(8, "08:15"), actualAt: at(8, "08:00"), description: "Truck departed empty from Ljubljana", scope: "orders", actor: operator },
    { id: "dt-e11", orderId: "DT-1042", recordedAt: at(8, "09:20"), description: "Resources assigned", scope: "orders", actor: operator },
    { id: "dt-e12", orderId: "DT-1045", recordedAt: at(8, "09:25"), description: "Resources assigned", scope: "orders", actor: operator },
    { id: "dt-e13", orderId: "DT-1043", recordedAt: at(8, "09:51"), description: "Expected delivery delay flagged", scope: "orders", actor: alertSystem },
  ],
  ledger: [
    { orderId: "DT-1047", bookedAt: at(8, "08:50"), revenueCents: 164000, transportCostCents: 108000 },
    { orderId: "DT-1048", bookedAt: at(7, "16:50"), revenueCents: 239000, transportCostCents: 176500 },
    { orderId: "DT-1039", bookedAt: at(2, "14:00"), revenueCents: 132500, transportCostCents: 84500 },
  ],
};

const logistics: DashboardFixtures = {
  orders: [
    order("DL-2071", "Meridian Textiles", "in-route", stop("pickup", "Ljubljana", 8, "10:30", estimate("11:05", "09:45")), stop("delivery", "Klagenfurt", 8, "17:00"),
      { assignment: { driver: "driver-1", truck: "truck-1", trailer: "trailer-1" } }),
    order("DL-2072", "Cobalt Workshop", "pending", stop("pickup", "Kranj", 8, "14:00"), stop("delivery", "Linz", 9, "10:00")),
    order("DL-2073", "Coral Ceramics", "arrived-at-pickup", stop("pickup", "Graz", 8, "09:15", { arrivedAt: at(8, "09:12") }), stop("delivery", "Maribor", 9, "14:20"),
      { trailerRequired: false, assignment: { driver: "driver-2", truck: "truck-2" } }),
    order("DL-2074", "Longshore Components", "completed", stop("pickup", "Trieste", 7, "13:30", { arrivedAt: at(7, "13:40") }), stop("delivery", "Koper", 8, "08:00", { arrivedAt: at(8, "08:05") }),
      { completedAt: at(8, "08:40"), assignment: { driver: "driver-3", truck: "truck-3", trailer: "trailer-2" } }),
    order("DL-2075", "Tidal Instruments", "cancelled", stop("pickup", "Split", 10, "11:30"), stop("delivery", "Zagreb", 10, "17:30"), { cancelledAt: at(7, "16:30") }),
    order("DL-2076", "Beacon Paper", "pending", stop("pickup", "Nova Gorica", 21, "07:30"), stop("delivery", "Verona", 21, "15:00")),
  ],
  resources: [
    ...resources("truck", ["Truck 41", "Rigid 17", "Truck 50", "Truck 53"], 3),
    ...resources("trailer", ["Trailer 43", "Trailer 45", "Trailer 48"], 2),
    ...resources("driver", ["Iva Zupan", "Rok Horvat", "Lea Jarc", "Nejc Sitar"], 3),
  ],
  alerts: [
    { id: "dl-a1", orderId: "DL-2071", description: "Manual ETA is later than the pickup appointment", severity: "attention", scope: "orders" },
    { id: "dl-a2", orderId: "DL-2071", description: "Latest GPS location is stale", severity: "information", scope: "tracking" },
    { id: "dl-a3", orderId: "DL-2072", description: "Missing pickup contact details", severity: "information", scope: "orders" },
  ],
  activity: [
    { id: "dl-e1", orderId: "DL-2071", recordedAt: at(8, "09:45"), description: "Pickup estimate updated", scope: "orders", actor: operator },
    { id: "dl-e2", orderId: "DL-2074", recordedAt: at(8, "08:40"), description: "Order completed", scope: "orders", actor: operator },
    { id: "dl-e3", orderId: "DL-2075", recordedAt: at(7, "16:30"), description: "Order cancelled", scope: "orders", actor: operator },
    { id: "dl-e4", orderId: "DL-2073", recordedAt: at(8, "09:25"), actualAt: at(8, "09:12"), description: "Arrived at pickup in Graz", scope: "orders", actor: operator },
  ],
  ledger: [{ orderId: "DL-2074", bookedAt: at(8, "08:40"), revenueCents: 212500, transportCostCents: 147000 }],
};

const freight: DashboardFixtures = {
  orders: [
    order("DF-3011", "Copperworks Distribution", "pending", stop("pickup", "Ljubljana", 8, "12:10"), stop("delivery", "Zagreb", 8, "18:30")),
    order("DF-3012", "Delta Fixtures", "arrived-at-delivery", stop("pickup", "Ptuj", 7, "15:30", { arrivedAt: at(7, "15:50"), departedAt: at(7, "16:20") }), stop("delivery", "Graz", 8, "09:00", { arrivedAt: at(8, "09:05") }),
      { assignment: { driver: "driver-1", truck: "truck-1", trailer: "trailer-1" } }),
    order("DF-3013", "Larch Trade", "departed-from-delivery", stop("pickup", "Kranj", 7, "15:10", { arrivedAt: at(7, "15:10"), departedAt: at(7, "15:50") }),
      stop("delivery", "Trieste", 8, "08:15", { arrivedAt: at(8, "08:13"), departedAt: at(8, "09:00") }),
      { trailerRequired: false, assignment: { driver: "driver-2", truck: "truck-2" } }),
    order("DF-3014", "Wren Wholesale", "completed", stop("pickup", "Maribor", 7, "07:15", { arrivedAt: at(7, "07:12") }), stop("delivery", "Celje", 7, "15:15", { arrivedAt: at(7, "15:05") }),
      { completedAt: at(7, "16:30"), assignment: { driver: "driver-3", truck: "truck-1", trailer: "trailer-1" } }),
  ],
  resources: [
    ...resources("truck", ["Truck 71", "Rigid 72", "Truck 73"]),
    ...resources("trailer", ["Trailer 76", "Trailer 79"]),
    ...resources("driver", ["Tim Maj", "Lara Hribar", "Ožbej Kovač", "Mia Cirman"], 3),
  ],
  alerts: [
    { id: "df-a1", orderId: "DF-3011", description: "No driver assigned for pickup", severity: "attention", scope: "driver" },
    { id: "df-a2", orderId: "DF-3012", description: "Trailer assignment needs review", severity: "information", scope: "trailer" },
    { id: "df-a3", orderId: "DF-3013", description: "Review closeout after delivery departure", severity: "information", scope: "orders" },
  ],
  activity: [{ id: "df-e1", orderId: "DF-3012", recordedAt: at(8, "09:20"), actualAt: at(8, "09:05"), description: "Arrived at delivery in Graz", scope: "orders", actor: operator }],
  ledger: [{ orderId: "DF-3014", bookedAt: at(7, "16:30"), revenueCents: 99000, transportCostCents: 69300 }],
};

export const emptyDashboard: DashboardFixtures = { orders: [], resources: [], alerts: [], activity: [], ledger: [] };
const byWorkspace: Readonly<Record<string, DashboardFixtures>> = { transport, logistics, freight };

export function dashboardFixtures(workspaceId: string): DashboardFixtures {
  return Object.hasOwn(byWorkspace, workspaceId) ? byWorkspace[workspaceId] : emptyDashboard;
}
