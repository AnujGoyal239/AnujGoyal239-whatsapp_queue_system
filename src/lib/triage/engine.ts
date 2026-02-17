import { DoctorSpecialty } from "@prisma/client";
import { GeminiClassifier } from "@/lib/ai/gemini";
import { sanitizeText } from "@/lib/utils/sanitize";
import { SPECIALTY_KEYWORD_MAP } from "@/lib/triage/keywordMap";

export interface TriageResult {
  specialty: DoctorSpecialty;
  confidence: "HIGH" | "LOW";
  method: "KEYWORD" | "AI";
}

export class TriageEngine {
  private gemini = new GeminiClassifier();

  private classifyByKeyword(text: string): TriageResult | null {
    const lowered = text.toLowerCase();

    for (const [keyword, specialty] of Object.entries(SPECIALTY_KEYWORD_MAP)) {
      if (lowered.includes(keyword.toLowerCase())) {
        return { specialty, confidence: "HIGH", method: "KEYWORD" };
      }
    }

    return null;
  }

  private async classifyByGemini(text: string): Promise<TriageResult> {
    const specialty = await this.gemini.classifySymptom(text);
    return { specialty, confidence: "LOW", method: "AI" };
  }

  async classify(text: string): Promise<TriageResult> {
    const cleaned = sanitizeText(text);
    const keywordResult = this.classifyByKeyword(cleaned);
    if (keywordResult) return keywordResult;
    return await this.classifyByGemini(cleaned);
  }
}

