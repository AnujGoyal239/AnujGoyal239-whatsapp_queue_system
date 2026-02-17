import { GoogleGenerativeAI } from "@google/generative-ai";
import { DoctorSpecialty } from "@prisma/client";

const allowed = new Set<string>(Object.values(DoctorSpecialty));

export class GeminiClassifier {
  private client: GoogleGenerativeAI | null;

  constructor(private apiKey = process.env.GEMINI_API_KEY) {
    this.client = apiKey ? new GoogleGenerativeAI(apiKey) : null;
  }

  async classifySymptom(text: string): Promise<DoctorSpecialty> {
    if (!this.client) return DoctorSpecialty.GENERAL_MEDICINE;

    const prompt = [
      "Classify the following patient symptom into EXACTLY ONE of:",
      "GENERAL_MEDICINE | GASTROENTEROLOGY | CARDIOLOGY | DERMATOLOGY |",
      "ORTHOPAEDICS | PAEDIATRICS | GYNAECOLOGY | ENT",
      "",
      "Rules:",
      "- Return only the category name. No explanation.",
      "- Never provide a diagnosis or suggest medication.",
      "- If unclear, return GENERAL_MEDICINE.",
      "",
      `Symptoms: '${text}'`,
    ].join("\n");

    const model = this.client.getGenerativeModel({ model: "gemini-1.5-flash" });
    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim();

    // Normalize possible formatting.
    const candidate = raw.replace(/[`"' .]/g, "").toUpperCase();
    if (allowed.has(candidate)) return candidate as DoctorSpecialty;

    return DoctorSpecialty.GENERAL_MEDICINE;
  }
}

