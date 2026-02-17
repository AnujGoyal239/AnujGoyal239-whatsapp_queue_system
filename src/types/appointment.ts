import { AppointmentStatus } from "@prisma/client";
import { Doctor } from "./doctor";

export interface WhatsAppUser {
  id: string;
  phoneNumber: string;
  name?: string;
  createdAt: Date;
}

export interface Appointment {
  id: string;
  doctorId: string;
  whatsappUserId: string;
  date: Date;
  timeSlot: string;
  tokenNumber: number;
  symptomsText: string;
  isVoiceBooking: boolean;
  transcription?: string;
  status: AppointmentStatus;
  doctorNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppointmentWithRelations extends Appointment {
  doctor: Doctor;
  whatsappUser: WhatsAppUser;
}

export interface CreateAppointmentRequest {
  doctorId: string;
  date: string;
  timeSlot: string;
  symptomsText: string;
  phoneNumber: string;
  isVoiceBooking?: boolean;
  transcription?: string;
}

export interface UpdateAppointmentStatusRequest {
  status: AppointmentStatus;
}

export interface UpdateAppointmentNotesRequest {
  doctorNotes: string;
}