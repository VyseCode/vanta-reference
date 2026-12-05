import { apiResponse, requestBody } from "@/lib/http";
import { createRecord, listRecords } from "@/lib/services";

type RouteContext = { params: Promise<{ resource: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { resource } = await context.params;
  return apiResponse(() => listRecords(resource));
}

export async function POST(request: Request, context: RouteContext) {
  const { resource } = await context.params;
  return apiResponse(async () => {
    const body = await requestBody(request);
    return createRecord(resource, body);
  }, 201);
}
