import type { Prisma } from "@prisma/client";

export class TokenEngine {
  async generateToken(doctorId: string, date: Date, tx: Prisma.TransactionClient): Promise<number> {
    const existing = await tx.appointment.aggregate({
      _max: { tokenNumber: true },
      where: {
        doctorId,
        date,
        status: { not: "CANCELLED" },
      },
    });

    return (existing._max.tokenNumber ?? 0) + 1;
  }
}

