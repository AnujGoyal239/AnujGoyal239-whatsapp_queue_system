import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { handleRouteError } from "@/lib/utils/errorHandler";
import { CreateDoctorSchema } from "@/lib/validators/doctor";

export async function GET() {
  try {
    const data = await prisma.doctor.findMany({ orderBy: { name: "asc" } });
    return successResponse(data);
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const input = CreateDoctorSchema.parse(json);

    const data = await prisma.doctor.create({
      data: {
        name: input.name,
        specialty: input.specialty,
        slotDurationMinutes: input.slotDurationMinutes,
        startTime: input.startTime,
        endTime: input.endTime,
        availableDays: input.availableDays,
        isActive: input.isActive ?? true,
      },
    });

    return successResponse(data, 201);
  } catch (e) {
    return handleRouteError(e);
  }
}

