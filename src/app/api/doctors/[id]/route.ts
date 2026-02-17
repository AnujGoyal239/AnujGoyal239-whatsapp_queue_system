import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { handleRouteError } from "@/lib/utils/errorHandler";
import { UpdateDoctorSchema } from "@/lib/validators/doctor";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const json = await req.json();
    const input = UpdateDoctorSchema.parse(json);

    const data = await prisma.doctor.update({
      where: { id },
      data: input,
    });

    return successResponse(data);
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    await prisma.doctor.delete({ where: { id } });
    return successResponse({ deleted: true });
  } catch (e) {
    return handleRouteError(e);
  }
}

