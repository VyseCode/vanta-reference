import { apiResponse, requestBody } from "@/lib/http";
import {
  deleteVendor,
  getRecord,
  ServiceError,
  updateRecord,
} from "@/lib/services";

type RouteContext = {
  params: Promise<{ resource: string; id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { resource, id } = await context.params;
  return apiResponse(() => getRecord(resource, id));
}

export async function PATCH(request: Request, context: RouteContext) {
  const { resource, id } = await context.params;
  return apiResponse(async () => {
    const body = await requestBody(request);
    return updateRecord(resource, id, body);
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { resource, id } = await context.params;
  return apiResponse(async () => {
    if (resource !== "vendors") {
      throw new ServiceError("Only vendor records can be removed here.", 405);
    }
    return deleteVendor(id);
  });
}
