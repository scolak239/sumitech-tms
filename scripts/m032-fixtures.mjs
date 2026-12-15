const id = (number) => "00000000-0000-4000-8000-" + String(number).padStart(12, "0");

export const tenantA = { id: id(1), name: "Synthetic Cedar" };
export const tenantB = { id: id(2), name: "Synthetic Pine" };
export const sharedUser = id(101);
export const spareUser = id(102);
export const actorA = { tenantId: tenantA.id, id: id(201), userId: sharedUser, state: "active" };
export const actorB = { tenantId: tenantB.id, id: id(202), userId: sharedUser, state: "active" };
export const testMembershipId = id(301);
