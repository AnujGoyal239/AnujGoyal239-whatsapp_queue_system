import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { AppError, handleRouteError } from "@/lib/utils/errorHandler";
import { UpdateNotesSchema } from "@/lib/validators/appointment";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const json = await req.json();
    const input = UpdateNotesSchema.parse(json);

    const appt = await prisma.appointment.findUnique({ where: { id } });
    if (!appt) throw new AppError("Appointment not found", 404);

    const data = await prisma.appointment.update({
      where: { id },
      data: { doctorNotes: input.doctorNotes },
      include: { doctor: true, whatsappUser: true },
    });

    return successResponse(data);
  } catch (e) {
    return handleRouteError(e);
  }
}

