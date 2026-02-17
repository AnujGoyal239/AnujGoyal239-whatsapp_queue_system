import { DoctorSpecialty } from "@prisma/client";

export const SPECIALTY_KEYWORD_MAP: Record<string, DoctorSpecialty> = {
  // Gastroenterology
  stomach: DoctorSpecialty.GASTROENTEROLOGY,
  pet: DoctorSpecialty.GASTROENTEROLOGY,
  dard: DoctorSpecialty.GASTROENTEROLOGY,
  ulcer: DoctorSpecialty.GASTROENTEROLOGY,
  nausea: DoctorSpecialty.GASTROENTEROLOGY,

  // Cardiology
  chest: DoctorSpecialty.CARDIOLOGY,
  heart: DoctorSpecialty.CARDIOLOGY,

  // Dermatology
  skin: DoctorSpecialty.DERMATOLOGY,
  rash: DoctorSpecialty.DERMATOLOGY,
  itching: DoctorSpecialty.DERMATOLOGY,

  // General Medicine
  fever: DoctorSpecialty.GENERAL_MEDICINE,
  bukhar: DoctorSpecialty.GENERAL_MEDICINE,
  cold: DoctorSpecialty.GENERAL_MEDICINE,
};

