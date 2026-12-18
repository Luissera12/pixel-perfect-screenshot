import { describe, expect, it } from "vitest";

import {
  createContactCustomField,
  deleteContactCustomField,
  updateContactCustomField,
  updateContactNotes,
  type ContactProfileClient,
} from "@/lib/contact-profile.server";

type RecordedCall = { method: string; args: unknown[] };

function createRecordingClient() {
  const calls: RecordedCall[] = [];
  const builder = {
    update(payload: unknown) {
      calls.push({ method: "update", args: [payload] });
      return builder;
    },
    insert(payload: unknown) {
      calls.push({ method: "insert", args: [payload] });
      return builder;
    },
    delete() {
      calls.push({ method: "delete", args: [] });
      return builder;
    },
    eq(column: string, value: string) {
      calls.push({ method: "eq", args: [column, value] });
      return builder;
    },
    select(columns: string) {
      calls.push({ method: "select", args: [columns] });
      return builder;
    },
    async single() {
      return { data: { id: "field-1", contact_id: "mariana-alves" }, error: null };
    },
  };
  const client = {
    from(table: string) {
      calls.push({ method: "from", args: [table] });
      return builder;
    },
  } as unknown as ContactProfileClient;

  return { client, calls };
}

describe("Monitor contact profile persistence", () => {
  it("updates only the notes of the selected contact", async () => {
    const { client, calls } = createRecordingClient();

    await updateContactNotes(client, "mariana-alves", "Prefere retorno no período da tarde.");

    const update = calls.find((call) => call.method === "update");
    expect(update?.args[0]).toEqual({
      notes: "Prefere retorno no período da tarde.",
      updated_at: expect.any(String),
    });
    expect(Object.keys(update?.args[0] as Record<string, unknown>)).not.toContain(
      "origin_platform",
    );
    expect(calls).toContainEqual({ method: "eq", args: ["contact_id", "mariana-alves"] });
  });

  it("creates a custom field attached to the selected contact", async () => {
    const { client, calls } = createRecordingClient();

    await createContactCustomField(client, "carlos-mendes", "Cidade", "Campinas");

    expect(calls).toContainEqual({
      method: "insert",
      args: [
        {
          contact_id: "carlos-mendes",
          name: "Cidade",
          value: "Campinas",
          updated_at: expect.any(String),
        },
      ],
    });
  });

  it("edits a custom field only within the selected contact", async () => {
    const { client, calls } = createRecordingClient();

    await updateContactCustomField(client, "mariana-alves", "field-1", "Interesse", "Plano anual");

    expect(calls).toContainEqual({ method: "eq", args: ["id", "field-1"] });
    expect(calls).toContainEqual({ method: "eq", args: ["contact_id", "mariana-alves"] });
  });

  it("deletes a custom field only within the selected contact", async () => {
    const { client, calls } = createRecordingClient();

    await deleteContactCustomField(client, "mariana-alves", "field-1");

    expect(calls).toContainEqual({ method: "delete", args: [] });
    expect(calls).toContainEqual({ method: "eq", args: ["id", "field-1"] });
    expect(calls).toContainEqual({ method: "eq", args: ["contact_id", "mariana-alves"] });
  });
});
