import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { AppError, handleRouteError } from "@/lib/utils/errorHandler";
import { UpdateScheduleSchema } from "@/lib/validators/doctor";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const input = UpdateScheduleSchema.parse(json);

    const doctor = await prisma.doctor.findUnique({ where: { id: input.doctorId } });
    if (!doctor) throw new AppError("Doctor not found", 404);

    const data = await prisma.doctor.update({
      where: { id: input.doctorId },
      data: {
        slotDurationMinutes: input.slotDurationMinutes,
        startTime: input.startTime,
        endTime: input.endTime,
        availableDays: input.availableDays,
      },
    });

    return successResponse(data);
  } catch (e) {
    return handleRouteError(e);
  }
}

