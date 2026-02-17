import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/utils/apiResponse";
import { handleRouteError } from "@/lib/utils/errorHandler";

function todayDateOnly() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function GET() {
  try {
    const today = todayDateOnly();

    const [doctors, appointments, todayAppointments] = await Promise.all([
      prisma.doctor.count({ where: { isActive: true } }),
      prisma.appointment.count(),
      prisma.appointment.count({ where: { date: today } }),
    ]);

    return successResponse({
      doctors,
      appointments,
      todayAppointments
    });
  } catch (e) {
    return handleRouteError(e);
  }
}

