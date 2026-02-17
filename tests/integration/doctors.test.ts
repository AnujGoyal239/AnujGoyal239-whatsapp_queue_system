import request from "supertest";
import { createServer } from "http";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/doctors/route";
import { DoctorSpecialty } from "@prisma/client";

// Mock Prisma
jest.mock("@/lib/db/prisma", () => ({
  prisma: {
    doctor: {
      findMany: jest.fn(),
      create: jest.fn()
    }
  }
}));

// Mock Clerk auth
jest.mock("@clerk/nextjs/server", () => ({
  auth: jest.fn(() => ({
    userId: "user-1",
    sessionClaims: {
      metadata: { role: "ADMIN" }
    }
  }))
}));

import { prisma } from "@/lib/db/prisma";

describe("/api/doctors", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/doctors", () => {
    it("should return list of doctors", async () => {
      const mockDoctors = [
        {
          id: "doctor-1",
          name: "Dr. John Doe",
          specialty: DoctorSpecialty.GENERAL_MEDICINE,
          slotDurationMinutes: 15,
          startTime: "09:00",
          endTime: "17:00",
          availableDays: [1, 2, 3, 4, 5],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      (prisma.doctor.findMany as jest.Mock).mockResolvedValue(mockDoctors);

      const mockRequest = new NextRequest("http://localhost:3000/api/doctors");
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toEqual(mockDoctors);
      expect(prisma.doctor.findMany).toHaveBeenCalledWith({
        orderBy: { name: "asc" }
      });
    });

    it("should handle database errors", async () => {
      (prisma.doctor.findMany as jest.Mock).mockRejectedValue(new Error("Database error"));

      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
      expect(data.error).toBe("Database error");
    });
  });

  describe("POST /api/doctors", () => {
    const validDoctorData = {
      name: "Dr. Jane Smith",
      specialty: DoctorSpecialty.CARDIOLOGY,
      slotDurationMinutes: 30,
      startTime: "10:00",
      endTime: "18:00",
      availableDays: [1, 2, 3, 4, 5],
      isActive: true
    };

    it("should create a new doctor with valid data", async () => {
      const mockCreatedDoctor = {
        id: "doctor-2",
        ...validDoctorData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.doctor.create as jest.Mock).mockResolvedValue(mockCreatedDoctor);

      const mockRequest = new NextRequest("http://localhost:3000/api/doctors", {
        method: "POST",
        body: JSON.stringify(validDoctorData),
        headers: {
          "Content-Type": "application/json"
        }
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.data).toEqual(mockCreatedDoctor);
      expect(prisma.doctor.create).toHaveBeenCalledWith({
        data: validDoctorData
      });
    });

    it("should reject invalid doctor data", async () => {
      const invalidData = {
        name: "", // Invalid: empty name
        specialty: "INVALID_SPECIALTY",
        slotDurationMinutes: 5, // Invalid: too short
        startTime: "invalid-time",
        endTime: "invalid-time",
        availableDays: [8, 9], // Invalid: days don't exist
        isActive: "not-boolean"
      };

      const mockRequest = new NextRequest("http://localhost:3000/api/doctors", {
        method: "POST",
        body: JSON.stringify(invalidData),
        headers: {
          "Content-Type": "application/json"
        }
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain("validation");
    });

    it("should handle database creation errors", async () => {
      (prisma.doctor.create as jest.Mock).mockRejectedValue(new Error("Database constraint violation"));

      const mockRequest = new NextRequest("http://localhost:3000/api/doctors", {
        method: "POST",
        body: JSON.stringify(validDoctorData),
        headers: {
          "Content-Type": "application/json"
        }
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
      expect(data.error).toBe("Database constraint violation");
    });

    it("should set default isActive to true if not provided", async () => {
      const dataWithoutIsActive = {
        name: "Dr. Test",
        specialty: DoctorSpecialty.GENERAL_MEDICINE,
        slotDurationMinutes: 15,
        startTime: "09:00",
        endTime: "17:00",
        availableDays: [1, 2, 3, 4, 5]
      };

      const mockCreatedDoctor = {
        id: "doctor-3",
        ...dataWithoutIsActive,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.doctor.create as jest.Mock).mockResolvedValue(mockCreatedDoctor);

      const mockRequest = new NextRequest("http://localhost:3000/api/doctors", {
        method: "POST",
        body: JSON.stringify(dataWithoutIsActive),
        headers: {
          "Content-Type": "application/json"
        }
      });

      const response = await POST(mockRequest);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.data.isActive).toBe(true);
      expect(prisma.doctor.create).toHaveBeenCalledWith({
        data: {
          ...dataWithoutIsActive,
          isActive: true
        }
      });
    });
  });
});