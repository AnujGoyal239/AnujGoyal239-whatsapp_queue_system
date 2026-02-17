import OpenAI from "openai";

export class WhisperTranscriber {
  private client: OpenAI | null;

  constructor(private apiKey = process.env.OPENAI_API_KEY) {
    this.client = apiKey ? new OpenAI({ apiKey }) : null;
  }

  async transcribeAudio(audioBuffer: Buffer, mimeType: string): Promise<string> {
    if (!this.client) throw new Error("OPENAI_API_KEY is not set");

    const file = new File([new Uint8Array(audioBuffer)], "audio", { type: mimeType });

    const res = await this.client.audio.transcriptions.create({
      file,
      model: "whisper-1",
    });

    return res.text;
  }
}

