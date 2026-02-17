import { AppointmentStatus, type Doctor } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { RedisCache, slotLockKey } from "@/lib/cache/redis";
import { AppError } from "@/lib/utils/errorHandler";
import { assertDateOnlyString, assertTimeString, toDateOnly } from "@/lib/utils/date";
import { generateSlots } from "@/lib/booking/slotGenerator";
import { TokenEngine } from "@/lib/booking/token";

export interface BookingRequest {
  phoneNumber: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  symptomsText: string;
  isVoiceBooking: boolean;
  transcription?: string;
}

export interface BookingResult {
  tokenNumber: number;
  appointmentId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  confirmationMessage: string;
}

export class BookingEngine {
  private cache = new RedisCache();
  private token = new TokenEngine();

  async getAvailableSlots(doctorId: string, date: string): Promise<string[]> {
    assertDateOnlyString(date);

    const cached = await this.cache.getCachedSlots(doctorId, date);
    if (cached) return cached;

    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor || !doctor.isActive) return [];

    const dateObj = toDateOnly(date);
    const weekday = dateObj.getUTCDay(); // 0=Sun..6=Sat
    if (!doctor.availableDays.includes(weekday)) return [];

    const allSlots = generateSlots({
      startTime: doctor.startTime,
      endTime: doctor.endTime,
      slotDurationMinutes: doctor.slotDurationMinutes,
    });

    const booked = await prisma.appointment.findMany({
      where: {
        doctorId,
        date: dateObj,
        status: { not: AppointmentStatus.CANCELLED },
      },
      select: { timeSlot: true },
    });
    const bookedSet = new Set(booked.map((b) => b.timeSlot));
    const available = allSlots.filter((s) => !bookedSet.has(s));

    await this.cache.setCachedSlots(doctorId, date, available);
    return available;
  }

  private async acquireSlotLock(doctorId: string, date: string, timeSlot: string) {
    const key = slotLockKey({ doctorId, date, time: timeSlot });
    const ok = await this.cache.acquireLock(key, 60);
    return { ok, key };
  }

  async bookAppointment(request: BookingRequest): Promise<BookingResult> {
    assertDateOnlyString(request.date);
    assertTimeString(request.timeSlot);

    const doctor = await prisma.doctor.findUnique({ where: { id: request.doctorId } });
    if (!doctor || !doctor.isActive) throw new AppError("Doctor not available", 400);

    const dateObj = toDateOnly(request.date);
    const weekday = dateObj.getUTCDay();
    if (!doctor.availableDays.includes(weekday)) throw new AppError("Doctor not available on this day", 400);

    const { ok, key } = await this.acquireSlotLock(request.doctorId, request.date, request.timeSlot);
    if (!ok) throw new AppError("Slot just taken, please choose another", 409);

    try {
      const result = await prisma.$transaction(async (tx) => {
        const whatsappUser = await tx.whatsAppUser.upsert({
          where: { phoneNumber: request.phoneNumber },
          update: {},
          create: { phoneNumber: request.phoneNumber },
        });

        const tokenNumber = await this.token.generateToken(request.doctorId, dateObj, tx);

        const appt = await tx.appointment.create({
          data: {
            doctorId: request.doctorId,
            whatsappUserId: whatsappUser.id,
            date: dateObj,
            timeSlot: request.timeSlot,
            tokenNumber,
            symptomsText: request.symptomsText,
            isVoiceBooking: request.isVoiceBooking,
            transcription: request.transcription,
            status: AppointmentStatus.BOOKED,
          },
          select: { id: true, tokenNumber: true },
        });

        return { appointmentId: appt.id, tokenNumber: appt.tokenNumber };
      });

      await this.cache.invalidateSlotsCache(request.doctorId, request.date);

      return {
        appointmentId: result.appointmentId,
        tokenNumber: result.tokenNumber,
        doctorName: doctor.name,
        date: request.date,
        timeSlot: request.timeSlot,
        confirmationMessage: `Confirmed! Token #${result.tokenNumber} for ${doctor.name} at ${request.timeSlot} on ${request.date}`,
      };
    } catch (e: any) {
      // Prisma unique constraint violation (slot/token conflicts)
      if (e?.code === "P2002") {
        throw new AppError("Slot just taken, please choose another", 409);
      }
      throw e;
    } finally {
      await this.cache.releaseLock(key);
    }
  }
}

