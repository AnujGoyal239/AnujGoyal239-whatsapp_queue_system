import { TriageEngine } from "@/lib/triage/engine";
import { DoctorSpecialty } from "@prisma/client";

// Mock the AI module
jest.mock("@/lib/ai/gemini", () => ({
  GeminiClassifier: jest.fn().mockImplementation(() => ({
    classifySymptom: jest.fn().mockResolvedValue(DoctorSpecialty.GENERAL_MEDICINE)
  }))
}));

// Mock the sanitize utility
jest.mock("@/lib/utils/sanitize", () => ({
  sanitizeText: jest.fn((text: string) => text.toLowerCase().trim())
}));

describe("TriageEngine", () => {
  let triageEngine: TriageEngine;

  beforeEach(() => {
    triageEngine = new TriageEngine();
  });

  describe("classify", () => {
    it("should classify stomach pain as GASTROENTEROLOGY using keywords", async () => {
      const result = await triageEngine.classify("I have stomach pain");
      
      expect(result.specialty).toBe(DoctorSpecialty.GASTROENTEROLOGY);
      expect(result.method).toBe("KEYWORD");
      expect(result.confidence).toBe("HIGH");
    });

    it("should classify chest pain as CARDIOLOGY using keywords", async () => {
      const result = await triageEngine.classify("I have chest pain");
      
      expect(result.specialty).toBe(DoctorSpecialty.CARDIOLOGY);
      expect(result.method).toBe("KEYWORD");
      expect(result.confidence).toBe("HIGH");
    });

    it("should classify skin rash as DERMATOLOGY using keywords", async () => {
      const result = await triageEngine.classify("I have a skin rash");
      
      expect(result.specialty).toBe(DoctorSpecialty.DERMATOLOGY);
      expect(result.method).toBe("KEYWORD");
      expect(result.confidence).toBe("HIGH");
    });

    it("should use AI fallback for unknown symptoms", async () => {
      const result = await triageEngine.classify("I have some unknown symptoms");
      
      expect(result.specialty).toBe(DoctorSpecialty.GENERAL_MEDICINE);
      expect(result.method).toBe("AI");
      expect(result.confidence).toBe("LOW");
    });

    it("should handle Hindi keywords", async () => {
      const result = await triageEngine.classify("Mujhe pet mein dard hai");
      
      expect(result.specialty).toBe(DoctorSpecialty.GASTROENTEROLOGY);
      expect(result.method).toBe("KEYWORD");
      expect(result.confidence).toBe("HIGH");
    });

    it("should handle fever symptoms", async () => {
      const result = await triageEngine.classify("I have fever and cold");
      
      expect(result.specialty).toBe(DoctorSpecialty.GENERAL_MEDICINE);
      expect(result.method).toBe("KEYWORD");
      expect(result.confidence).toBe("HIGH");
    });
  });
});