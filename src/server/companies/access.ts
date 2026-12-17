import "server-only";

import { getActiveIdentity } from "@/server/auth/identity";
import { getAuthRuntime, verifyAuthDatabase } from "@/server/auth/runtime";
import { createRuntimeDatabase } from "@/server/db";

type CompanyDatabase = ReturnType<typeof createRuntimeDatabase>;
type Identity = NonNullable<Awaited<ReturnType<typeof getActiveIdentity>>>;
let database: CompanyDatabase | undefined;

async function companyRequest<T>(headers: Headers, operation: (identity: Identity, db: CompanyDatabase) => Promise<T>) {
  try {
    const runtime = getAuthRuntime();
    if (!runtime) return { status: "unavailable" } as const;
    await verifyAuthDatabase(runtime.pool);
    const identity = await getActiveIdentity(runtime, headers);
    if (!identity) return { status: "anonymous" } as const;
    database ??= createRuntimeDatabase();
    return { status: "authorized", data: await operation(identity, database) } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}

export function listCompanies(headers: Headers) {
  return companyRequest(headers, (identity, db) => db.listCompanies(identity));
}

export function readCompany(headers: Headers, selector: string) {
  return companyRequest(headers, (identity, db) => db.withTenantTransaction(identity, selector, "view", async (_client, company) => company));
}

export function selectCompany(request: Request, selector: string) {
  return companyRequest(request.headers, (identity, db) => db.withTenantTransaction(identity, selector, "select", async (_client, company) => company));
}
