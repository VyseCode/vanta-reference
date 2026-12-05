import { apiResponse, requestBody } from "@/lib/http";
import { getSettings, updateSettings } from "@/lib/services";

export async function GET() {
  return apiResponse(getSettings);
}

export async function PATCH(request: Request) {
  return apiResponse(async () => updateSettings(await requestBody(request)));
}
