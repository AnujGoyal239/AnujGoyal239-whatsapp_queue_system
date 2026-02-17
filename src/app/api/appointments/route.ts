import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { handleRouteError } from "@/lib/utils/errorHandler";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId") ?? undefined;
    const date = searchParams.get("date") ?? undefined; // YYYY-MM-DD (optional)

    const data = await prisma.appointment.findMany({
      where: {
        doctorId,
        ...(date ? { date: new Date(`${date}T00:00:00.000Z`) } : {}),
      },
      orderBy: [{ date: "desc" }, { tokenNumber: "asc" }],
      include: { doctor: true, whatsappUser: true },
    });

    return successResponse(data);
  } catch (e) {
    return handleRouteError(e);
  }
}

