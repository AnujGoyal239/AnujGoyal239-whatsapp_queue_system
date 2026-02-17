import { DoctorSpecialty } from "@prisma/client";

export interface Doctor {
  id: string;
  name: string;
  specialty: DoctorSpecialty;
  slotDurationMinutes: number;
  startTime: string;
  endTime: string;
  availableDays: number[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDoctorRequest {
  name: string;
  specialty: DoctorSpecialty;
  slotDurationMinutes: number;
  startTime: string;
  endTime: string;
  availableDays: number[];
  isActive?: boolean;
}

export interface UpdateDoctorRequest extends Partial<CreateDoctorRequest> {
  id: string;
}

export interface DoctorWithAppointments extends Doctor {
  appointments: Array<{
    id: string;
    date: Date;
    timeSlot: string;
    status: string;
  }>;
}