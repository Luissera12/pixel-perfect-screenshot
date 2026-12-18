import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { contactCommercialStatuses } from "@/lib/contact-profile";
import { generateAndSaveContactAIAnalysis } from "@/lib/contact-profile-ai.server";
import {
  createContactCustomField,
  createContactProfileClient,
  deleteContactCustomField,
  readContactProfile,
  updateContactCommercialStatus,
  updateContactCustomField,
  updateContactNotes,
} from "@/lib/contact-profile.server";

const contactId = z.string().trim().min(1).max(100);
const contactInput = z.object({ contactId });
const notesInput = contactInput.extend({ notes: z.string().max(5000) });
const commercialStatusInput = contactInput.extend({
  commercialStatus: z.enum(contactCommercialStatuses),
});
const analysisInput = contactInput.extend({
  contactName: z.string().trim().min(1).max(120),
  messages: z
    .array(
      z.object({
        author: z.enum(["contact", "human", "automation"]),
        authorName: z.string().trim().min(1).max(120),
        body: z.string().trim().min(1).max(4000),
      }),
    )
    .min(1)
    .max(40),
});
const customFieldInput = contactInput.extend({
  name: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(500),
});
const existingCustomFieldInput = customFieldInput.extend({ fieldId: z.string().uuid() });
const deleteCustomFieldInput = contactInput.extend({ fieldId: z.string().uuid() });

export const getContactProfile = createServerFn({ method: "GET" })
  .inputValidator((input) => contactInput.parse(input))
  .handler(async ({ data }) => {
    return readContactProfile(createContactProfileClient(), data.contactId);
  });

export const saveContactNotes = createServerFn({ method: "POST" })
  .inputValidator((input) => notesInput.parse(input))
  .handler(async ({ data }) => {
    await updateContactNotes(createContactProfileClient(), data.contactId, data.notes);
    return { success: true };
  });

export const saveContactCommercialStatus = createServerFn({ method: "POST" })
  .inputValidator((input) => commercialStatusInput.parse(input))
  .handler(async ({ data }) => {
    await updateContactCommercialStatus(
      createContactProfileClient(),
      data.contactId,
      data.commercialStatus,
    );
    return { success: true };
  });

export const generateContactAIAnalysis = createServerFn({ method: "POST" })
  .inputValidator((input) => analysisInput.parse(input))
  .handler(async ({ data }) => {
    return generateAndSaveContactAIAnalysis(
      createContactProfileClient(),
      data.contactId,
      data.contactName,
      data.messages,
    );
  });

export const addContactCustomField = createServerFn({ method: "POST" })
  .inputValidator((input) => customFieldInput.parse(input))
  .handler(async ({ data }) => {
    await createContactCustomField(
      createContactProfileClient(),
      data.contactId,
      data.name,
      data.value,
    );
    return { success: true };
  });

export const editContactCustomField = createServerFn({ method: "POST" })
  .inputValidator((input) => existingCustomFieldInput.parse(input))
  .handler(async ({ data }) => {
    await updateContactCustomField(
      createContactProfileClient(),
      data.contactId,
      data.fieldId,
      data.name,
      data.value,
    );
    return { success: true };
  });

export const removeContactCustomField = createServerFn({ method: "POST" })
  .inputValidator((input) => deleteCustomFieldInput.parse(input))
  .handler(async ({ data }) => {
    await deleteContactCustomField(createContactProfileClient(), data.contactId, data.fieldId);
    return { success: true };
  });
