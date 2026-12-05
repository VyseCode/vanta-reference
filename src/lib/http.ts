import { ServiceError } from "./services";

export async function apiResponse<T>(action: () => Promise<T>, status = 200) {
  try {
    return Response.json({ data: await action() }, { status });
  } catch (error) {
    if (error instanceof ServiceError) {
      return Response.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Vanta Reference API error:", error);
    return Response.json(
      { error: "Workspace data could not be saved. Check MongoDB and retry." },
      { status: 500 },
    );
  }
}

export async function requestBody(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ServiceError("Enter valid form data before saving.");
  }
}
