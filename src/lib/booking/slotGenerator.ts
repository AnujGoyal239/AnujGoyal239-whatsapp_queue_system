import { assertTimeString } from "@/lib/utils/date";

function toMinutes(hhmm: string) {
  assertTimeString(hhmm);
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function generateSlots(params: {
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
}): string[] {
  const start = toMinutes(params.startTime);
  const end = toMinutes(params.endTime);
  const duration = params.slotDurationMinutes;
  if (duration <= 0) return [];
  if (end <= start) return [];

  const slots: string[] = [];
  for (let t = start; t + duration <= end; t += duration) {
    slots.push(toHHMM(t));
  }
  return slots;
}

