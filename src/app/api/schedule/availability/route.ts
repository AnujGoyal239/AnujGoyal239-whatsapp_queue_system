import { BookingEngine } from "@/lib/booking/engine";
import { successResponse } from "@/lib/utils/apiResponse";
import { AppError, handleRouteError } from "@/lib/utils/errorHandler";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId");
    const date = searchParams.get("date"); // YYYY-MM-DD
    if (!doctorId || !date) throw new AppError("doctorId and date are required", 400);

    const engine = new BookingEngine();
    const slots = await engine.getAvailableSlots(doctorId, date);
    return successResponse({ doctorId, date, slots });
  } catch (e) {
    return handleRouteError(e);
  }
}

