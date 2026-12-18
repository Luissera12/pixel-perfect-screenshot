import { z } from "zod";

export const contactCommercialStatuses = [
  "Novo contato",
  "Em avaliação",
  "Negociação",
  "Ganho",
  "Sem interesse",
] as const;

export type ContactCommercialStatus = (typeof contactCommercialStatuses)[number];

export const contactAIAnalysisSchema = z.object({
  summary: z.string().trim().min(1).max(1200),
  signals: z.array(z.string().trim().min(1).max(240)).min(1).max(4),
  nextStep: z.string().trim().min(1).max(500),
});

export type ContactAIAnalysis = z.infer<typeof contactAIAnalysisSchema>;

export type ContactAnalysisMessage = {
  author: "contact" | "human" | "automation";
  authorName: string;
  body: string;
};

export type ContactOrigin = {
  platform: string | null;
  ad: string | null;
  campaign: string | null;
  adSet: string | null;
  url: string | null;
  enteredAt: string | null;
};

export type ContactCustomField = {
  id: string;
  name: string;
  value: string;
};

export type ContactProfile = {
  contactId: string;
  commercialStatus: ContactCommercialStatus | null;
  origin: ContactOrigin;
  notes: string;
  customFields: ContactCustomField[];
  aiAnalysis: ContactAIAnalysis | null;
  aiAnalyzedAt: string | null;
};
