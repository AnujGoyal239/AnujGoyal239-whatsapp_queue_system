import { BookingEngine } from "@/lib/booking/engine";
import { TokenEngine } from "@/lib/booking/token";
import { RedisCache } from "@/lib/cache/redis";
import { prisma } from "@/lib/db/prisma";
import { AppointmentStatus, DoctorSpecialty } from "@prisma/client";

// Mock dependencies
jest.mock("@/lib/db/prisma", () => ({
  prisma: {
    doctor: {
      findUnique: jest.fn()
    },
    appointment: {
      findMany: jest.fn(),
      create: jest.fn()
    },
    whatsAppUser: {
      upsert: jest.fn()
    },
    $transaction: jest.fn()
  }
}));

jest.mock("@/lib/cache/redis");
jest.mock("@/lib/booking/token");

describe("BookingEngine", () => {
  let bookingEngine: BookingEngine;
  let mockRedisCache: jest.Mocked<RedisCache>;
  let mockTokenEngine: jest.Mocked<TokenEngine>;

  beforeEach(() => {
    jest.clearAllMocks();
    bookingEngine = new BookingEngine();
    mockRedisCache = new RedisCache() as jest.Mocked<RedisCache>;
    mockTokenEngine = new TokenEngine() as jest.Mocked<TokenEngine>;
    
    // Set up the mocked instances
    (bookingEngine as any).cache = mockRedisCache;
    (bookingEngine as any).token = mockTokenEngine;
  });

  describe("getAvailableSlots", () => {
    const mockDoctor = {
      id: "doctor-1",
      name: "Dr. Test",
      specialty: DoctorSpecialty.GENERAL_MEDICINE,
      isActive: true,
      startTime: "09:00",
      endTime: "17:00",
      slotDurationMinutes: 30,
      availableDays: [1, 2, 3, 4, 5], // Mon-Fri
      createdAt: new Date(),
      updatedAt: new Date()
    };

    it("should return cached slots if available", async () => {
      const cachedSlots = ["09:00", "09:30", "10:00"];
      mockRedisCache.getCachedSlots.mockResolvedValue(cachedSlots);

      const result = await bookingEngine.getAvailableSlots("doctor-1", "2024-01-15");

      expect(result).toEqual(cachedSlots);
      expect(mockRedisCache.getCachedSlots).toHaveBeenCalledWith("doctor-1", "2024-01-15");
    });

    it("should return empty array for inactive doctor", async () => {
      mockRedisCache.getCachedSlots.mockResolvedValue(null);
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue({
        ...mockDoctor,
        isActive: false
      });

      const result = await bookingEngine.getAvailableSlots("doctor-1", "2024-01-15");

      expect(result).toEqual([]);
    });

    it("should return empty array for unavailable day", async () => {
      mockRedisCache.getCachedSlots.mockResolvedValue(null);
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue(mockDoctor);

      // Sunday (day 0) - not in availableDays
      const result = await bookingEngine.getAvailableSlots("doctor-1", "2024-01-14");

      expect(result).toEqual([]);
    });

    it("should generate and cache slots for available day", async () => {
      mockRedisCache.getCachedSlots.mockResolvedValue(null);
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue(mockDoctor);
      (prisma.appointment.findMany as jest.Mock).mockResolvedValue([
        { timeSlot: "09:30" } // One slot is booked
      ]);
      mockRedisCache.setCachedSlots.mockResolvedValue(undefined);

      // Monday (day 1) - in availableDays
      const result = await bookingEngine.getAvailableSlots("doctor-1", "2024-01-15");

      expect(result).toContain("09:00");
      expect(result).toContain("10:00");
      expect(result).not.toContain("09:30"); // Should be filtered out as booked
      expect(mockRedisCache.setCachedSlots).toHaveBeenCalled();
    });
  });

  describe("bookAppointment", () => {
    const mockBookingRequest = {
      phoneNumber: "+1234567890",
      doctorId: "doctor-1",
      date: "2024-01-15",
      timeSlot: "10:00",
      symptomsText: "Test symptoms",
      isVoiceBooking: false
    };

    const mockDoctor = {
      id: "doctor-1",
      name: "Dr. Test",
      specialty: DoctorSpecialty.GENERAL_MEDICINE,
      isActive: true,
      availableDays: [1, 2, 3, 4, 5],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    it("should successfully book an appointment", async () => {
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue(mockDoctor);
      mockRedisCache.acquireLock.mockResolvedValue(true);
      mockRedisCache.releaseLock.mockResolvedValue(undefined);
      mockRedisCache.invalidateSlotsCache.mockResolvedValue(undefined);

      const mockTransaction = jest.fn().mockResolvedValue({
        appointmentId: "appointment-1",
        tokenNumber: 1
      });
      (prisma.$transaction as jest.Mock).mockImplementation(mockTransaction);

      const result = await bookingEngine.bookAppointment(mockBookingRequest);

      expect(result).toEqual({
        appointmentId: "appointment-1",
        tokenNumber: 1,
        doctorName: "Dr. Test",
        date: "2024-01-15",
        timeSlot: "10:00",
        confirmationMessage: "Confirmed! Token #1 for Dr. Test at 10:00 on 2024-01-15"
      });

      expect(mockRedisCache.acquireLock).toHaveBeenCalled();
      expect(mockRedisCache.releaseLock).toHaveBeenCalled();
      expect(mockRedisCache.invalidateSlotsCache).toHaveBeenCalledWith("doctor-1", "2024-01-15");
    });

    it("should throw error if slot is locked", async () => {
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue(mockDoctor);
      mockRedisCache.acquireLock.mockResolvedValue(false);

      await expect(bookingEngine.bookAppointment(mockBookingRequest))
        .rejects
        .toThrow("Slot just taken, please choose another");
    });

    it("should throw error if doctor is not active", async () => {
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue({
        ...mockDoctor,
        isActive: false
      });

      await expect(bookingEngine.bookAppointment(mockBookingRequest))
        .rejects
        .toThrow("Doctor not available");
    });

    it("should throw error if doctor is not available on the day", async () => {
      (prisma.doctor.findUnique as jest.Mock).mockResolvedValue({
        ...mockDoctor,
        availableDays: [1, 2, 3, 4, 5] // Mon-Fri
      });

      const sundayRequest = {
        ...mockBookingRequest,
        date: "2024-01-14" // Sunday
      };

      await expect(bookingEngine.bookAppointment(sundayRequest))
        .rejects
        .toThrow("Doctor not available on this day");
    });
  });
});