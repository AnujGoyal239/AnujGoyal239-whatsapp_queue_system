import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { TriageEngine } from "@/lib/triage/engine";
import { WhatsAppClient } from "@/lib/whatsapp/client";
import { WhatsAppMessageBuilder } from "@/lib/whatsapp/messageBuilder";
import { BookingEngine } from "@/lib/booking/engine";
import { RedisCache } from "@/lib/cache/redis";
import { getFlowState, setFlowState, clearFlowState } from "@/lib/whatsapp/flowState";
import { handleRouteError } from "@/lib/utils/errorHandler";
import { WhisperTranscriber } from "@/lib/ai/whisper";

export const runtime = "nodejs";

interface WhatsAppWebhookPayload {
  object: "whatsapp_business_account";
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messages?: Array<{
          from: string;
          type: "text" | "audio";
          text?: { body: string };
          audio?: { id: string; mime_type: string };
          timestamp: string;
        }>;
      };
      field: string;
    }>;
  }>;
}

function verifyMetaSignature(rawBody: string, signatureHeader: string | null) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return true; // allow dev without signature validation

  if (!signatureHeader) return false;
  const match = signatureHeader.match(/^sha256=(.+)$/);
  if (!match) return false;

  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const provided = match[1];
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  } catch {
    return false;
  }
}

function isNumericReply(text: string) {
  return /^\d+$/.test(text.trim());
}

function dateFromChoice(choice: number) {
  const now = new Date();
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const d = new Date(base);
  d.setUTCDate(base.getUTCDate() + (choice - 1));
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && token && verifyToken && token === verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const ok = verifyMetaSignature(rawBody, req.headers.get("x-hub-signature-256"));
    if (!ok) return new NextResponse("Invalid signature", { status: 401 });

    const payload = JSON.parse(rawBody) as WhatsAppWebhookPayload;
    const message = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message) return NextResponse.json({ ok: true });

    const from = message.from;
    const client = new WhatsAppClient();
    const builder = new WhatsAppMessageBuilder();
    const triage = new TriageEngine();
    const booking = new BookingEngine();
    const limiter = new RedisCache();

    const rate = await limiter.incrementRateLimit(from);
    if (rate > 30) {
      await client.sendText(from, "Too many requests. Please try again later.");
      return NextResponse.json({ ok: true });
    }

    let text: string | null = null;
    let isVoice = false;
    let transcription: string | undefined;

    if (message.type === "text") {
      text = message.text?.body ?? null;
    } else if (message.type === "audio") {
      isVoice = true;
      const mediaId = message.audio?.id;
      const mimeType = message.audio?.mime_type ?? "audio/ogg";
      if (!mediaId) throw new Error("Missing audio media id");

      const media = await client.downloadMedia(mediaId);
      const whisper = new WhisperTranscriber();
      transcription = await whisper.transcribeAudio(media.buffer, mimeType);
      text = transcription;
    }

    if (!text) return NextResponse.json({ ok: true });

    const trimmed = text.trim();
    if (trimmed.length === 0) return NextResponse.json({ ok: true });

    if (trimmed.toLowerCase() === "hi" || trimmed.toLowerCase() === "hello" || trimmed.toLowerCase() === "start") {
      await clearFlowState(from);
      await client.sendText(from, "Hi! Please describe your symptoms (text or voice note).");
      return NextResponse.json({ ok: true });
    }

    const state = await getFlowState(from);

    // Step 1: Doctor selection
    if (state?.step === "AWAITING_DOCTOR" && isNumericReply(trimmed)) {
      const idx = Number(trimmed) - 1;
      const doctorId = state.doctorIds[idx];
      if (!doctorId) {
        await client.sendText(from, builder.buildError("UNKNOWN"));
        return NextResponse.json({ ok: true });
      }

      await setFlowState(from, {
        step: "AWAITING_DATE",
        createdAt: new Date().toISOString(),
        symptomsText: state.symptomsText,
        specialty: state.specialty,
        doctorId,
      });

      await client.sendText(from, builder.buildDateSelection());
      return NextResponse.json({ ok: true });
    }

    // Step 2: Date selection
    if (state?.step === "AWAITING_DATE" && isNumericReply(trimmed)) {
      const choice = Number(trimmed);
      if (![1, 2, 3].includes(choice)) {
        await client.sendText(from, builder.buildError("UNKNOWN"));
        return NextResponse.json({ ok: true });
      }

      const date = dateFromChoice(choice);
      const slots = await booking.getAvailableSlots(state.doctorId, date);
      const doctor = await prisma.doctor.findUnique({ where: { id: state.doctorId } });
      const doctorName = doctor?.name ?? "Doctor";

      await setFlowState(from, {
        step: "AWAITING_SLOT",
        createdAt: new Date().toISOString(),
        symptomsText: state.symptomsText,
        specialty: state.specialty,
        doctorId: state.doctorId,
        date,
        slots,
      });

      await client.sendText(from, builder.buildSlotSelection(doctorName, date, slots));
      return NextResponse.json({ ok: true });
    }

    // Step 3: Slot selection and booking
    if (state?.step === "AWAITING_SLOT" && isNumericReply(trimmed)) {
      const idx = Number(trimmed) - 1;
      const timeSlot = state.slots[idx];
      if (!timeSlot) {
        await client.sendText(from, builder.buildError("UNKNOWN"));
        return NextResponse.json({ ok: true });
      }

      const result = await booking.bookAppointment({
        phoneNumber: from,
        doctorId: state.doctorId,
        date: state.date,
        timeSlot,
        symptomsText: state.symptomsText,
        isVoiceBooking: isVoice,
        transcription,
      });

      await clearFlowState(from);
      await client.sendText(from, builder.buildConfirmation(result.confirmationMessage));
      return NextResponse.json({ ok: true });
    }

    // New conversation: treat as symptoms input
    const triageResult = await triage.classify(trimmed);
    const doctors = await prisma.doctor.findMany({
      where: { specialty: triageResult.specialty, isActive: true },
      orderBy: { name: "asc" },
    });

    if (doctors.length === 0) {
      await client.sendText(from, builder.buildError("NO_DOCTORS"));
      return NextResponse.json({ ok: true });
    }

    await setFlowState(from, {
      step: "AWAITING_DOCTOR",
      createdAt: new Date().toISOString(),
      symptomsText: trimmed,
      specialty: triageResult.specialty,
      doctorIds: doctors.map((d) => d.id),
    });

    await client.sendText(from, builder.buildDoctorSelection(doctors, triageResult.specialty));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

