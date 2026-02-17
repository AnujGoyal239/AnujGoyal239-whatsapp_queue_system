import { errorResponse } from "@/lib/utils/apiResponse";

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string,
  ) {
    super(message);
  }
}

export function handleRouteError(error: unknown) {
  if (error instanceof AppError) {
    return errorResponse(error.message, error.statusCode);
  }

  const message = error instanceof Error ? error.message : "Unknown error";

  if (process.env.NODE_ENV === "production") {
    return errorResponse("Internal server error", 500);
  }

  return errorResponse(message, 500);
}

