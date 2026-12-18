import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BriefcaseBusiness,
  FileText,
  Globe2,
  ListPlus,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  addContactCustomField,
  editContactCustomField,
  generateContactAIAnalysis,
  getContactProfile,
  removeContactCustomField,
  saveContactCommercialStatus,
  saveContactNotes,
} from "@/lib/contact-profile.functions";
import {
  contactCommercialStatuses,
  type ContactAnalysisMessage,
  type ContactCommercialStatus,
  type ContactCustomField,
} from "@/lib/contact-profile";
import { cn } from "@/lib/utils";

const inputClassName =
  "h-9 rounded-lg bg-background text-xs shadow-none placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-ring/20";

function formatEntryDate(value: string | null) {
  if (!value) return "Não informado";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Não informado";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(date);
}

function formatAnalysisDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function ContactProfilePanel({
  contactId,
  contactName,
  messages,
  className,
  onClose,
  onCommercialStatusChange,
}: {
  contactId: string;
  contactName: string;
  messages: ContactAnalysisMessage[];
  className?: string;
  onClose: () => void;
  onCommercialStatusChange: (status: ContactCommercialStatus) => void;
}) {
  const queryClient = useQueryClient();
  const queryKey = ["contact-profile", contactId];
  const getProfile = useServerFn(getContactProfile);
  const saveCommercialStatus = useServerFn(saveContactCommercialStatus);
  const generateAnalysis = useServerFn(generateContactAIAnalysis);
  const saveNotes = useServerFn(saveContactNotes);
  const addField = useServerFn(addContactCustomField);
  const editField = useServerFn(editContactCustomField);
  const removeField = useServerFn(removeContactCustomField);

  const [notesDraft, setNotesDraft] = useState<string | null>(null);
  const [notesSaved, setNotesSaved] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newValue, setNewValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editValue, setEditValue] = useState("");

  const profileQuery = useQuery({
    queryKey,
    queryFn: () => getProfile({ data: { contactId } }),
  });
  const profile = profileQuery.data;

  useEffect(() => {
    if (profile?.commercialStatus) onCommercialStatusChange(profile.commercialStatus);
  }, [onCommercialStatusChange, profile?.commercialStatus]);

  const invalidateProfile = async () => {
    await queryClient.invalidateQueries({ queryKey });
  };

  const commercialStatusMutation = useMutation({
    mutationFn: (commercialStatus: ContactCommercialStatus) =>
      saveCommercialStatus({ data: { contactId, commercialStatus } }),
    onSuccess: async (_result, commercialStatus) => {
      onCommercialStatusChange(commercialStatus);
      await invalidateProfile();
    },
  });

  const analysisMutation = useMutation({
    mutationFn: () => generateAnalysis({ data: { contactId, contactName, messages } }),
    onSuccess: invalidateProfile,
  });

  const notesMutation = useMutation({
    mutationFn: (notes: string) => saveNotes({ data: { contactId, notes } }),
    onSuccess: async () => {
      setNotesDraft(null);
      setNotesSaved(true);
      await invalidateProfile();
    },
  });

  const addMutation = useMutation({
    mutationFn: ({ name, value }: { name: string; value: string }) =>
      addField({ data: { contactId, name, value } }),
    onSuccess: async () => {
      setAdding(false);
      setNewName("");
      setNewValue("");
      await invalidateProfile();
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ fieldId, name, value }: { fieldId: string; name: string; value: string }) =>
      editField({ data: { contactId, fieldId, name, value } }),
    onSuccess: async () => {
      setEditingId(null);
      await invalidateProfile();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (fieldId: string) => removeField({ data: { contactId, fieldId } }),
    onSuccess: invalidateProfile,
  });

  const fieldMutationError = addMutation.isError || editMutation.isError || deleteMutation.isError;
  const fieldMutationPending =
    addMutation.isPending || editMutation.isPending || deleteMutation.isPending;

  const openAddForm = () => {
    setEditingId(null);
    setAdding(true);
    addMutation.reset();
    editMutation.reset();
    deleteMutation.reset();
  };

  const openEditForm = (field: ContactCustomField) => {
    setAdding(false);
    setEditingId(field.id);
    setEditName(field.name);
    setEditValue(field.value);
    addMutation.reset();
    editMutation.reset();
    deleteMutation.reset();
  };

  const submitNewField = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addMutation.mutate({ name: newName, value: newValue });
  };

  const submitEditedField = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;
    editMutation.mutate({ fieldId: editingId, name: editName, value: editValue });
  };

  const analysisDate = profile?.aiAnalyzedAt ? formatAnalysisDate(profile.aiAnalyzedAt) : null;

  const originItems = profile
    ? [
        { label: "Plataforma", value: profile.origin.platform || "Não informado" },
        { label: "Anúncio", value: profile.origin.ad || "Não informado" },
        { label: "Campanha", value: profile.origin.campaign || "Não informado" },
        { label: "Conjunto de anúncios", value: profile.origin.adSet || "Não informado" },
        { label: "URL", value: profile.origin.url || "Não informado" },
        { label: "Data de entrada", value: formatEntryDate(profile.origin.enteredAt) },
      ]
    : [];

  return (
    <aside
      className={cn("min-h-0 flex-col border-l bg-card", className)}
      aria-label={`Informações do contato ${contactName}`}
    >
      <header className="flex shrink-0 items-center gap-3 border-b px-4 py-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
          <FileText className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-foreground">
            Informações do contato
          </h2>
          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{contactName}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground xl:hidden"
          aria-label="Fechar informações do contato"
          onClick={onClose}
        >
          <X className="size-4" />
        </Button>
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {profileQuery.isPending ? (
          <div className="space-y-4" aria-label="Carregando informações do contato">
            <Skeleton className="h-64 w-full bg-secondary" />
            <Skeleton className="h-36 w-full bg-secondary" />
            <Skeleton className="h-48 w-full bg-secondary" />
          </div>
        ) : profileQuery.isError || !profile ? (
          <div className="rounded-xl border bg-background p-4 text-center">
            <p className="text-xs font-medium text-foreground">
              {profileQuery.isError
                ? "Não foi possível carregar a ficha do contato."
                : "A ficha deste contato não está disponível."}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 text-xs"
              onClick={() => void profileQuery.refetch()}
            >
              Tentar novamente
            </Button>
          </div>
        ) : (
          <>
            <section
              className="rounded-xl border bg-card p-4 shadow-xs"
              aria-labelledby="commercial-status-title"
            >
              <div className="mb-3 flex items-center gap-2">
                <BriefcaseBusiness className="size-4 text-primary" aria-hidden="true" />
                <h3 id="commercial-status-title" className="text-xs font-semibold text-foreground">
                  Situação do cliente
                </h3>
              </div>
              <Select
                value={
                  commercialStatusMutation.isPending
                    ? commercialStatusMutation.variables
                    : (profile.commercialStatus ?? "")
                }
                disabled={commercialStatusMutation.isPending}
                onValueChange={(value) => {
                  const commercialStatus = contactCommercialStatuses.find(
                    (status) => status === value,
                  );
                  if (!commercialStatus) return;
                  commercialStatusMutation.reset();
                  commercialStatusMutation.mutate(commercialStatus);
                }}
              >
                <SelectTrigger
                  aria-label="Situação do cliente"
                  className="h-9 w-full rounded-lg bg-background text-xs shadow-none focus:ring-2 focus:ring-ring/20"
                >
                  <SelectValue placeholder="Selecione a situação" />
                </SelectTrigger>
                <SelectContent>
                  {contactCommercialStatuses.map((status) => (
                    <SelectItem key={status} value={status} className="text-xs">
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="mt-2 min-h-4" aria-live="polite">
                {commercialStatusMutation.isPending ? (
                  <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
                    Salvando situação...
                  </p>
                ) : commercialStatusMutation.isError ? (
                  <p className="text-[10px] leading-4 text-destructive" role="alert">
                    Não foi possível salvar a situação. Tente novamente.
                  </p>
                ) : commercialStatusMutation.isSuccess ? (
                  <p className="text-[10px] font-medium text-success">Situação salva.</p>
                ) : null}
              </div>
            </section>

            <section
              className="rounded-xl border bg-card p-4 shadow-xs"
              aria-labelledby="ai-analysis-title"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <h3 id="ai-analysis-title" className="text-xs font-semibold text-foreground">
                    Análise da IA
                  </h3>
                </div>
                {profile.aiAnalysis ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 shrink-0 px-1.5 text-[10px] text-primary hover:text-primary"
                    disabled={analysisMutation.isPending}
                    onClick={() => {
                      analysisMutation.reset();
                      analysisMutation.mutate();
                    }}
                  >
                    {analysisMutation.isPending ? (
                      <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                    )}
                    Atualizar
                  </Button>
                ) : null}
              </div>

              {analysisMutation.isPending && !profile.aiAnalysis ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg border bg-background px-3 py-4 text-[11px] text-muted-foreground">
                  <LoaderCircle className="size-4 shrink-0 animate-spin text-primary" />
                  Analisando o contato e a conversa...
                </div>
              ) : profile.aiAnalysis ? (
                <div className="mt-4 space-y-4">
                  <p className="text-xs leading-5 whitespace-pre-wrap text-foreground">
                    {profile.aiAnalysis.summary}
                  </p>
                  <div>
                    <h4 className="text-[9px] font-semibold tracking-[0.07em] text-muted-foreground uppercase">
                      Sinais observados
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {profile.aiAnalysis.signals.map((signal) => (
                        <li key={signal} className="flex items-start gap-2 text-[11px] leading-4">
                          <span
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                          <span>{signal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-secondary p-3">
                    <h4 className="text-[9px] font-semibold tracking-[0.07em] text-muted-foreground uppercase">
                      Próximo passo sugerido
                    </h4>
                    <p className="mt-1.5 text-[11px] leading-4 text-secondary-foreground">
                      {profile.aiAnalysis.nextStep}
                    </p>
                  </div>
                  {analysisDate && profile.aiAnalyzedAt ? (
                    <time
                      dateTime={profile.aiAnalyzedAt}
                      className="block text-[9px] text-muted-foreground"
                    >
                      Analisado em {analysisDate}
                    </time>
                  ) : null}
                </div>
              ) : (
                <div className="mt-3 rounded-lg border border-dashed px-3 py-4 text-center">
                  <p className="text-[11px] leading-4 text-muted-foreground">
                    Nenhuma análise gerada para este contato.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 h-8 bg-background text-[11px]"
                    onClick={() => {
                      analysisMutation.reset();
                      analysisMutation.mutate();
                    }}
                  >
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Gerar análise
                  </Button>
                </div>
              )}

              {analysisMutation.isPending && profile.aiAnalysis ? (
                <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
                  Atualizando análise...
                </p>
              ) : null}
              {analysisMutation.isError ? (
                <p className="mt-3 text-[10px] leading-4 text-destructive" role="alert">
                  Não foi possível gerar a análise. Tente novamente.
                </p>
              ) : null}
            </section>

            <section
              className="rounded-xl border bg-card p-4 shadow-xs"
              aria-labelledby="origin-title"
            >
              <div className="mb-4 flex items-center gap-2">
                <Globe2 className="size-4 text-primary" aria-hidden="true" />
                <h3 id="origin-title" className="text-xs font-semibold text-foreground">
                  Origem do cliente
                </h3>
              </div>
              <dl className="space-y-3.5">
                {originItems.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[9px] font-semibold tracking-[0.07em] text-muted-foreground uppercase">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-xs leading-5 break-words text-foreground">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section
              className="rounded-xl border bg-card p-4 shadow-xs"
              aria-labelledby="additional-info-title"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <ListPlus className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <h3 id="additional-info-title" className="text-xs font-semibold text-foreground">
                    Informações adicionais
                  </h3>
                </div>
                {!adding ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 shrink-0 px-1.5 text-[10px] text-primary hover:text-primary"
                    onClick={openAddForm}
                  >
                    + Adicionar informação
                  </Button>
                ) : null}
              </div>

              {adding ? (
                <form
                  className="mt-4 space-y-3 rounded-lg border bg-background p-3"
                  onSubmit={submitNewField}
                >
                  <div>
                    <Label htmlFor={`new-field-name-${contactId}`} className="text-[10px]">
                      Nome
                    </Label>
                    <Input
                      id={`new-field-name-${contactId}`}
                      value={newName}
                      onChange={(event) => setNewName(event.target.value)}
                      placeholder="Ex.: profissão"
                      maxLength={80}
                      required
                      className={cn(inputClassName, "mt-1.5")}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`new-field-value-${contactId}`} className="text-[10px]">
                      Valor
                    </Label>
                    <Input
                      id={`new-field-value-${contactId}`}
                      value={newValue}
                      onChange={(event) => setNewValue(event.target.value)}
                      placeholder="Ex.: arquiteta"
                      maxLength={500}
                      required
                      className={cn(inputClassName, "mt-1.5")}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 text-[11px]"
                      onClick={() => setAdding(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      className="h-8 text-[11px]"
                      disabled={addMutation.isPending}
                    >
                      {addMutation.isPending ? <LoaderCircle className="animate-spin" /> : null}
                      Adicionar
                    </Button>
                  </div>
                </form>
              ) : null}

              <div className="mt-4 space-y-2.5">
                {profile.customFields.length === 0 && !adding ? (
                  <p className="rounded-lg border border-dashed px-3 py-4 text-center text-[11px] leading-4 text-muted-foreground">
                    Nenhuma informação adicionada.
                  </p>
                ) : null}
                {profile.customFields.map((field) =>
                  editingId === field.id ? (
                    <form
                      key={field.id}
                      className="space-y-3 rounded-lg border bg-background p-3"
                      onSubmit={submitEditedField}
                    >
                      <div>
                        <Label htmlFor={`edit-field-name-${contactId}`} className="text-[10px]">
                          Nome
                        </Label>
                        <Input
                          id={`edit-field-name-${contactId}`}
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          maxLength={80}
                          required
                          className={cn(inputClassName, "mt-1.5")}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`edit-field-value-${contactId}`} className="text-[10px]">
                          Valor
                        </Label>
                        <Input
                          id={`edit-field-value-${contactId}`}
                          value={editValue}
                          onChange={(event) => setEditValue(event.target.value)}
                          maxLength={500}
                          required
                          className={cn(inputClassName, "mt-1.5")}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 text-[11px]"
                          onClick={() => setEditingId(null)}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          className="h-8 text-[11px]"
                          disabled={editMutation.isPending}
                        >
                          {editMutation.isPending ? (
                            <LoaderCircle className="animate-spin" />
                          ) : null}
                          Salvar
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div key={field.id} className="rounded-lg border bg-background p-3">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[9px] font-semibold tracking-[0.07em] text-muted-foreground uppercase">
                            {field.name}
                          </h4>
                          <p className="mt-1 text-xs leading-5 break-words whitespace-pre-wrap text-foreground">
                            {field.value}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground"
                            aria-label={`Editar ${field.name}`}
                            onClick={() => openEditForm(field)}
                            disabled={fieldMutationPending}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 text-muted-foreground hover:text-destructive"
                                aria-label={`Excluir ${field.name}`}
                                disabled={fieldMutationPending}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Excluir informação?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  O campo “{field.name}” será removido da ficha de {contactName}.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={() => deleteMutation.mutate(field.id)}
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  ),
                )}
              </div>
              {fieldMutationError ? (
                <p className="mt-3 text-[11px] leading-4 text-destructive" role="alert">
                  Não foi possível concluir a alteração. Tente novamente.
                </p>
              ) : null}
            </section>

            <section
              className="rounded-xl border bg-card p-4 shadow-xs"
              aria-labelledby="notes-title"
            >
              <div className="mb-3 flex items-center gap-2">
                <FileText className="size-4 text-primary" aria-hidden="true" />
                <h3 id="notes-title" className="text-xs font-semibold text-foreground">
                  Observações
                </h3>
              </div>
              <Label htmlFor={`contact-notes-${contactId}`} className="sr-only">
                Observações sobre o cliente
              </Label>
              <Textarea
                id={`contact-notes-${contactId}`}
                value={notesDraft ?? profile.notes}
                onChange={(event) => {
                  setNotesDraft(event.target.value);
                  setNotesSaved(false);
                  notesMutation.reset();
                }}
                placeholder="Registre informações importantes sobre o cliente..."
                maxLength={5000}
                className="min-h-28 resize-none rounded-lg bg-background text-xs leading-5 shadow-none placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-ring/20"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1" aria-live="polite">
                  {notesMutation.isError ? (
                    <p className="text-[10px] leading-4 text-destructive" role="alert">
                      Não foi possível salvar. Tente novamente.
                    </p>
                  ) : notesSaved ? (
                    <p className="text-[10px] font-medium text-success">Observações salvas.</p>
                  ) : null}
                </div>
                <Button
                  size="sm"
                  className="h-8 shrink-0 text-[11px]"
                  disabled={notesMutation.isPending || notesDraft === null}
                  onClick={() => notesMutation.mutate(notesDraft ?? profile.notes)}
                >
                  {notesMutation.isPending ? <LoaderCircle className="animate-spin" /> : null}
                  Salvar observações
                </Button>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
