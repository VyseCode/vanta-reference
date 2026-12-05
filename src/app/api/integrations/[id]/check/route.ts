import { apiResponse } from "@/lib/http";
import { refreshIntegration } from "@/lib/services";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return apiResponse(() => refreshIntegration(id));
}
