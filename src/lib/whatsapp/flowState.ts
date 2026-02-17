import { ensureRedisConnected, redis } from "@/lib/cache/redis";

export type FlowStep = "AWAITING_DOCTOR" | "AWAITING_DATE" | "AWAITING_SLOT";

export type FlowState =
  | {
      step: "AWAITING_DOCTOR";
      createdAt: string;
      symptomsText: string;
      specialty: string;
      doctorIds: string[];
    }
  | {
      step: "AWAITING_DATE";
      createdAt: string;
      symptomsText: string;
      specialty: string;
      doctorId: string;
    }
  | {
      step: "AWAITING_SLOT";
      createdAt: string;
      symptomsText: string;
      specialty: string;
      doctorId: string;
      date: string;
      slots: string[];
    };

function key(phoneNumber: string) {
  return `flow:phone:${phoneNumber}`;
}

export async function getFlowState(phoneNumber: string): Promise<FlowState | null> {
  await ensureRedisConnected();
  const raw = await redis.get(key(phoneNumber));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FlowState;
  } catch {
    return null;
  }
}

export async function setFlowState(phoneNumber: string, state: FlowState, ttlSeconds = 10 * 60) {
  await ensureRedisConnected();
  await redis.set(key(phoneNumber), JSON.stringify(state), { EX: ttlSeconds });
}

export async function clearFlowState(phoneNumber: string) {
  await ensureRedisConnected();
  await redis.del(key(phoneNumber));
}

