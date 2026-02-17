import { z } from "zod";

export const UpdateStatusSchema = z.object({
  status: z.enum(["BOOKED", "CHECKED_IN", "IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"]),
});

export const UpdateNotesSchema = z.object({
  doctorNotes: z.string().min(1).max(2000),
});

