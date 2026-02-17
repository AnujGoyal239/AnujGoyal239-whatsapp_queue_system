export class WhatsAppClient {
  constructor(
    private accessToken = process.env.WHATSAPP_ACCESS_TOKEN,
    private phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID,
  ) {}

  private assertConfigured() {
    if (!this.accessToken) throw new Error("WHATSAPP_ACCESS_TOKEN is not set");
    if (!this.phoneNumberId) throw new Error("WHATSAPP_PHONE_NUMBER_ID is not set");
  }

  async sendText(to: string, body: string) {
    this.assertConfigured();

    const url = `https://graph.facebook.com/v21.0/${this.phoneNumberId}/messages`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`WhatsApp send failed: ${res.status} ${text}`);
    }
  }

  /**
   * Downloads media by ID using the Meta Graph API.
   * Returns a Buffer + content-type.
   */
  async downloadMedia(mediaId: string): Promise<{ buffer: Buffer; mimeType: string }> {
    this.assertConfigured();

    const metaUrl = `https://graph.facebook.com/v21.0/${mediaId}`;
    const metaRes = await fetch(metaUrl, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    if (!metaRes.ok) {
      const text = await metaRes.text();
      throw new Error(`WhatsApp media meta failed: ${metaRes.status} ${text}`);
    }

    const meta = (await metaRes.json()) as { url: string; mime_type?: string };
    const mediaRes = await fetch(meta.url, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    if (!mediaRes.ok) {
      const text = await mediaRes.text();
      throw new Error(`WhatsApp media download failed: ${mediaRes.status} ${text}`);
    }

    const arrayBuf = await mediaRes.arrayBuffer();
    const mimeType = meta.mime_type ?? mediaRes.headers.get("content-type") ?? "application/octet-stream";

    return { buffer: Buffer.from(arrayBuf), mimeType };
  }
}

