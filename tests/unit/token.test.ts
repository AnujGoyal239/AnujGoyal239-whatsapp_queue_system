import { TokenEngine } from "@/lib/booking/token";
import { PrismaClient } from "@prisma/client";

// Mock Prisma transaction
const mockTx = {
  appointment: {
    aggregate: jest.fn()
  }
} as any;

describe("TokenEngine", () => {
  let tokenEngine: TokenEngine;

  beforeEach(() => {
    jest.clearAllMocks();
    tokenEngine = new TokenEngine();
  });

  describe("generateToken", () => {
    it("should generate token 1 for first appointment of the day", async () => {
      mockTx.appointment.aggregate.mockResolvedValue({
        _max: { tokenNumber: null }
      });

      const result = await tokenEngine.generateToken("doctor-1", new Date("2024-01-15"), mockTx);

      expect(result).toBe(1);
      expect(mockTx.appointment.aggregate).toHaveBeenCalledWith({
        _max: { tokenNumber: true },
        where: {
          doctorId: "doctor-1",
          date: new Date("2024-01-15"),
          status: { not: "CANCELLED" }
        }
      });
    });

    it("should generate sequential token numbers", async () => {
      mockTx.appointment.aggregate.mockResolvedValue({
        _max: { tokenNumber: 5 }
      });

      const result = await tokenEngine.generateToken("doctor-1", new Date("2024-01-15"), mockTx);

      expect(result).toBe(6);
    });

    it("should handle zero as existing max token", async () => {
      mockTx.appointment.aggregate.mockResolvedValue({
        _max: { tokenNumber: 0 }
      });

      const result = await tokenEngine.generateToken("doctor-1", new Date("2024-01-15"), mockTx);

      expect(result).toBe(1);
    });

    it("should exclude cancelled appointments from token calculation", async () => {
      const result = await tokenEngine.generateToken("doctor-1", new Date("2024-01-15"), mockTx);

      expect(mockTx.appointment.aggregate).toHaveBeenCalledWith({
        _max: { tokenNumber: true },
        where: {
          doctorId: "doctor-1",
          date: new Date("2024-01-15"),
          status: { not: "CANCELLED" }
        }
      });
    });

    it("should generate different tokens for different doctors on same day", async () => {
      // First doctor has 3 appointments
      mockTx.appointment.aggregate.mockResolvedValueOnce({
        _max: { tokenNumber: 3 }
      });

      const result1 = await tokenEngine.generateToken("doctor-1", new Date("2024-01-15"), mockTx);
      expect(result1).toBe(4);

      // Second doctor has 1 appointment
      mockTx.appointment.aggregate.mockResolvedValueOnce({
        _max: { tokenNumber: 1 }
      });

      const result2 = await tokenEngine.generateToken("doctor-2", new Date("2024-01-15"), mockTx);
      expect(result2).toBe(2);
    });

    it("should generate different tokens for same doctor on different days", async () => {
      // Day 1 has 5 appointments
      mockTx.appointment.aggregate.mockResolvedValueOnce({
        _max: { tokenNumber: 5 }
      });

      const result1 = await tokenEngine.generateToken("doctor-1", new Date("2024-01-15"), mockTx);
      expect(result1).toBe(6);

      // Day 2 has 2 appointments
      mockTx.appointment.aggregate.mockResolvedValueOnce({
        _max: { tokenNumber: 2 }
      });

      const result2 = await tokenEngine.generateToken("doctor-1", new Date("2024-01-16"), mockTx);
      expect(result2).toBe(3);
    });
  });
});