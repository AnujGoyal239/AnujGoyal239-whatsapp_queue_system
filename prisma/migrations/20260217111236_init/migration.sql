-- CreateEnum
CREATE TYPE "DoctorSpecialty" AS ENUM ('GENERAL_MEDICINE', 'GASTROENTEROLOGY', 'CARDIOLOGY', 'DERMATOLOGY', 'ORTHOPAEDICS', 'PAEDIATRICS', 'GYNAECOLOGY', 'ENT');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('BOOKED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'NO_SHOW', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('ADMIN', 'DOCTOR', 'RECEPTIONIST');

-- CreateTable
CREATE TABLE "Doctor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "specialty" "DoctorSpecialty" NOT NULL,
    "slotDurationMinutes" INTEGER NOT NULL DEFAULT 15,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "availableDays" INTEGER[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Doctor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhatsAppUser" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WhatsAppUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Appointment" (
    "id" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "whatsappUserId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "timeSlot" TEXT NOT NULL,
    "tokenNumber" INTEGER NOT NULL,
    "symptomsText" TEXT NOT NULL,
    "isVoiceBooking" BOOLEAN NOT NULL DEFAULT false,
    "transcription" TEXT,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'BOOKED',
    "doctorNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Doctor_specialty_idx" ON "Doctor"("specialty");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppUser_phoneNumber_key" ON "WhatsAppUser"("phoneNumber");

-- CreateIndex
CREATE INDEX "WhatsAppUser_phoneNumber_idx" ON "WhatsAppUser"("phoneNumber");

-- CreateIndex
CREATE INDEX "Appointment_doctorId_date_idx" ON "Appointment"("doctorId", "date");

-- CreateIndex
CREATE INDEX "Appointment_date_status_idx" ON "Appointment"("date", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_doctorId_date_timeSlot_key" ON "Appointment"("doctorId", "date", "timeSlot");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_doctorId_date_tokenNumber_key" ON "Appointment"("doctorId", "date", "tokenNumber");

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_whatsappUserId_fkey" FOREIGN KEY ("whatsappUserId") REFERENCES "WhatsAppUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
