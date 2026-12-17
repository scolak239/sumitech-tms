import { getAuthRuntime } from "@/server/auth/runtime";
import { selectCompany } from "@/server/companies/access";

export const runtime = "nodejs";
const noCache = { "Cache-Control": "private, no-store" };

export async function POST(request: Request, context: RouteContext<"/api/companies/[companyId]/select">) {
  try {
    const auth = getAuthRuntime();
    if (!auth) return new Response("Company unavailable.", { status: 404, headers: noCache });
    if (new URL(request.url).origin !== auth.origin || request.headers.get("origin") !== auth.origin) {
      return new Response("Company unavailable.", { status: 403, headers: noCache });
    }
    const { companyId } = await context.params;
    const result = await selectCompany(request, companyId);
    if (result.status === "anonymous") return new Response("Sign in to continue.", { status: 401, headers: noCache });
    if (result.status === "authorized" && result.data) {
      return new Response(null, { status: 303, headers: { ...noCache, Location: "/account/companies/" + result.data.id } });
    }
    if (result.status === "authorized") return new Response("Company unavailable.", { status: 404, headers: noCache });
  } catch {
    // Keep connection and configuration details out of the response.
  }
  return new Response("Company services are temporarily unavailable.", { status: 503, headers: noCache });
}
