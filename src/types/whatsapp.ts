export interface WhatsAppMessage {
  from: string;
  type: "text" | "audio" | "image" | "document";
  text?: {
    body: string;
  };
  audio?: {
    id: string;
    mime_type: string;
  };
  timestamp: string;
}

export interface WhatsAppWebhookPayload {
  object: "whatsapp_business_account";
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messages?: WhatsAppMessage[];
        statuses?: Array<{
          id: string;
          status: "sent" | "delivered" | "read" | "failed";
          timestamp: string;
          recipient_id: string;
        }>;
      };
      field: string;
    }>;
  }>;
}

export interface WhatsAppFlowState {
  step: "AWAITING_DOCTOR" | "AWAITING_DATE" | "AWAITING_SLOT";
  createdAt: string;
  symptomsText: string;
  specialty: string;
  doctorId?: string;
  doctorIds?: string[];
  date?: string;
  slots?: string[];
}

export interface WhatsAppMediaResponse {
  url: string;
  mime_type: string;
  sha256: string;
  file_size: number;
  id: string;
}

export interface WhatsAppSendMessageRequest {
  messaging_product: "whatsapp";
  to: string;
  type: "text";
  text: {
    body: string;
  };
}