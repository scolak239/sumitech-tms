import { authenticationRequest } from "@/server/auth/operations";

export const runtime = "nodejs";

export async function POST(request: Request, context: RouteContext<"/api/access/[operation]">) {
  const { operation } = await context.params;
  return authenticationRequest(request, operation);
}
