import { z } from "zod";

export const CreateDoctorSchema = z.object({
  name: z.string().min(2),
  specialty: z.enum([
    "GENERAL_MEDICINE",
    "GASTROENTEROLOGY",
    "CARDIOLOGY",
    "DERMATOLOGY",
    "ORTHOPAEDICS",
    "PAEDIATRICS",
    "GYNAECOLOGY",
    "ENT",
  ]),
  slotDurationMinutes: z.number().min(10).max(60),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  availableDays: z.array(z.number().min(0).max(6)).min(1),
  isActive: z.boolean().optional(),
});

export const UpdateDoctorSchema = CreateDoctorSchema.partial();

export const UpdateScheduleSchema = z.object({
  doctorId: z.string().uuid(),
  slotDurationMinutes: z.number().min(10).max(60),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  availableDays: z.array(z.number().min(0).max(6)).min(1),
});

