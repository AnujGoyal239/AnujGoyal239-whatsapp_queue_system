import { AppointmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { AppError, handleRouteError } from "@/lib/utils/errorHandler";
import { UpdateStatusSchema } from "@/lib/validators/appointment";

const allowedTransitions: Record<AppointmentStatus, AppointmentStatus[]> = {
  BOOKED: ["CHECKED_IN", "NO_SHOW", "CANCELLED"],
  CHECKED_IN: ["IN_PROGRESS", "NO_SHOW", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  NO_SHOW: [],
  CANCELLED: [],
};

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const json = await req.json();
    const input = UpdateStatusSchema.parse(json);

    const appt = await prisma.appointment.findUnique({ where: { id } });
    if (!appt) throw new AppError("Appointment not found", 404);

    const current = appt.status;
    const next = input.status as AppointmentStatus;

    if (current === next) return successResponse(appt);
    if (!allowedTransitions[current].includes(next)) {
      throw new AppError(`Invalid status transition: ${current} -> ${next}`, 400);
    }

    const data = await prisma.appointment.update({
      where: { id },
      data: { status: next },
      include: { doctor: true, whatsappUser: true },
    });

    return successResponse(data);
  } catch (e) {
    return handleRouteError(e);
  }
}

