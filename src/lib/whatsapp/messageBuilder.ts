import type { Doctor } from "@prisma/client";

export class WhatsAppMessageBuilder {
  buildDoctorSelection(doctors: Doctor[], specialtyLabel: string) {
    const lines = [
      `Based on your symptoms, you may need: ${specialtyLabel}.`,
      "",
      "Reply with the doctor number to proceed:",
      ...doctors.map((d, i) => `${i + 1}. ${d.name}`),
    ];
    return lines.join("\n");
  }

  buildDateSelection() {
    return [
      "Choose appointment date:",
      "1. Today",
      "2. Tomorrow",
      "3. Day after tomorrow",
      "",
      "Reply 1, 2, or 3.",
    ].join("\n");
  }

  buildSlotSelection(doctorName: string, date: string, availableSlots: string[]) {
    if (availableSlots.length === 0) {
      return `No slots available for ${doctorName} on ${date}. Reply 'hi' to start again.`;
    }

    const shown = availableSlots.slice(0, 10);
    return [
      `Available slots for ${doctorName} on ${date}:`,
      ...shown.map((s, i) => `${i + 1}. ${s}`),
      "",
      "Reply with the slot number to book.",
    ].join("\n");
  }

  buildConfirmation(message: string) {
    return message;
  }

  buildError(reason: "NO_DOCTORS" | "NO_SLOTS" | "BOOKING_FAILED" | "UNKNOWN") {
    switch (reason) {
      case "NO_DOCTORS":
        return "Sorry, no doctors are available for that specialty right now. Reply 'hi' to try again.";
      case "NO_SLOTS":
        return "Sorry, no slots are available. Reply 'hi' to try again.";
      case "BOOKING_FAILED":
        return "Sorry, booking failed due to a temporary issue. Reply 'hi' to try again.";
      default:
        return "Sorry, I couldn’t process that. Reply 'hi' to start again.";
    }
  }
}

