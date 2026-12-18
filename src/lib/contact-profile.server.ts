import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  contactAIAnalysisSchema,
  contactCommercialStatuses,
  type ContactCommercialStatus,
  type ContactProfile,
} from "@/lib/contact-profile";
import type { Database } from "@/integrations/supabase/types";

export type ContactProfileClient = SupabaseClient<Database>;

type ContactCustomFieldRow = Database["public"]["Tables"]["monitor_contact_custom_fields"]["Row"];

export function createContactProfileClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !key) {
    throw new Error("A conexão com o banco de dados não está configurada.");
  }

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function mapCustomField(field: ContactCustomFieldRow) {
  return { id: field.id, name: field.name, value: field.value };
}

function mapCommercialStatus(value: string | null): ContactCommercialStatus | null {
  return contactCommercialStatuses.find((status) => status === value) ?? null;
}

function mapAIAnalysis(value: string | null) {
  if (!value) return null;
  try {
    const parsed = contactAIAnalysisSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function readContactProfile(
  client: ContactProfileClient,
  contactId: string,
): Promise<ContactProfile | null> {
  const [detailsResult, fieldsResult] = await Promise.all([
    client
      .from("monitor_contact_details")
      .select(
        "contact_id, commercial_status, origin_platform, origin_ad, origin_campaign, origin_ad_set, origin_url, entered_at, notes, ai_analysis, ai_analyzed_at",
      )
      .eq("contact_id", contactId)
      .maybeSingle(),
    client
      .from("monitor_contact_custom_fields")
      .select("id, contact_id, name, value, created_at, updated_at")
      .eq("contact_id", contactId)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  if (detailsResult.error || fieldsResult.error) {
    throw new Error("Não foi possível carregar a ficha do contato.");
  }

  const details = detailsResult.data;
  if (!details) return null;

  return {
    contactId: details.contact_id,
    commercialStatus: mapCommercialStatus(details.commercial_status),
    origin: {
      platform: details.origin_platform,
      ad: details.origin_ad,
      campaign: details.origin_campaign,
      adSet: details.origin_ad_set,
      url: details.origin_url,
      enteredAt: details.entered_at,
    },
    notes: details.notes,
    customFields: fieldsResult.data.map(mapCustomField),
    aiAnalysis: mapAIAnalysis(details.ai_analysis),
    aiAnalyzedAt: details.ai_analyzed_at,
  };
}

export async function updateContactNotes(
  client: ContactProfileClient,
  contactId: string,
  notes: string,
) {
  const { error } = await client
    .from("monitor_contact_details")
    .update({ notes, updated_at: new Date().toISOString() })
    .eq("contact_id", contactId)
    .select("contact_id")
    .single();

  if (error) throw new Error("Não foi possível salvar as observações.");
}

export async function updateContactCommercialStatus(
  client: ContactProfileClient,
  contactId: string,
  commercialStatus: ContactCommercialStatus,
) {
  const { error } = await client
    .from("monitor_contact_details")
    .update({ commercial_status: commercialStatus, updated_at: new Date().toISOString() })
    .eq("contact_id", contactId)
    .select("contact_id")
    .single();

  if (error) throw new Error("Não foi possível salvar a situação do cliente.");
}

export async function updateContactAIAnalysis(
  client: ContactProfileClient,
  contactId: string,
  analysis: string,
  analyzedAt: string,
) {
  const { error } = await client
    .from("monitor_contact_details")
    .update({ ai_analysis: analysis, ai_analyzed_at: analyzedAt, updated_at: analyzedAt })
    .eq("contact_id", contactId)
    .select("contact_id")
    .single();

  if (error) throw new Error("Não foi possível salvar a análise do contato.");
}

export async function createContactCustomField(
  client: ContactProfileClient,
  contactId: string,
  name: string,
  value: string,
) {
  const { error } = await client
    .from("monitor_contact_custom_fields")
    .insert({ contact_id: contactId, name, value, updated_at: new Date().toISOString() })
    .select("id")
    .single();

  if (error) throw new Error("Não foi possível adicionar a informação.");
}

export async function updateContactCustomField(
  client: ContactProfileClient,
  contactId: string,
  fieldId: string,
  name: string,
  value: string,
) {
  const { error } = await client
    .from("monitor_contact_custom_fields")
    .update({ name, value, updated_at: new Date().toISOString() })
    .eq("id", fieldId)
    .eq("contact_id", contactId)
    .select("id")
    .single();

  if (error) throw new Error("Não foi possível editar a informação.");
}

export async function deleteContactCustomField(
  client: ContactProfileClient,
  contactId: string,
  fieldId: string,
) {
  const { error } = await client
    .from("monitor_contact_custom_fields")
    .delete()
    .eq("id", fieldId)
    .eq("contact_id", contactId)
    .select("id")
    .single();

  if (error) throw new Error("Não foi possível excluir a informação.");
}
