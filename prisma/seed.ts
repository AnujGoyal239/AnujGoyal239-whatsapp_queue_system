import { PrismaClient, DoctorSpecialty } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const doctorsCount = await prisma.doctor.count();
  if (doctorsCount > 0) return;

  await prisma.doctor.createMany({
    data: [
      {
        name: "Dr. Rajesh",
        specialty: DoctorSpecialty.GENERAL_MEDICINE,
        slotDurationMinutes: 15,
        startTime: "09:00",
        endTime: "13:00",
        availableDays: [1, 2, 3, 4, 5],
        isActive: true,
      },
      {
        name: "Dr. Priya",
        specialty: DoctorSpecialty.DERMATOLOGY,
        slotDurationMinutes: 15,
        startTime: "10:00",
        endTime: "14:00",
        availableDays: [1, 3, 5],
        isActive: true,
      },
      {
        name: "Dr. Anil",
        specialty: DoctorSpecialty.CARDIOLOGY,
        slotDurationMinutes: 20,
        startTime: "11:00",
        endTime: "16:00",
        availableDays: [2, 4, 6],
        isActive: true,
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

