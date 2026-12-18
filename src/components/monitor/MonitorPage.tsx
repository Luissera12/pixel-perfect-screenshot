import { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  BellRing,
  Bot,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Clock3,
  History,
  Instagram,
  LayoutDashboard,
  LoaderCircle,
  MessageCircle,
  MessageSquareText,
  MonitorDot,
  MoreHorizontal,
  Pause,
  Play,
  Search,
  SearchX,
  Settings2,
  Sparkles,
  Star,
  UserRound,
  UsersRound,
  Workflow,
} from "lucide-react";

import { ContactProfilePanel } from "@/components/monitor/ContactProfilePanel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ContactCommercialStatus } from "@/lib/contact-profile";
import { cn } from "@/lib/utils";

type ConversationStatus = "open" | "waiting" | "closed";
type Channel = "WhatsApp" | "Instagram" | "Webchat";
type MessageAuthor = "contact" | "human" | "automation";

type MonitorSearch = {
  q?: string | undefined;
  status?: string | undefined;
  fase?: string | undefined;
};

type Conversation = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  channel: Channel;
  time: string;
  preview: string;
  phase: string;
  commercialStatus: ContactCommercialStatus;
  score: string;
  signal: "Quente" | "Morno" | "Frio";
  owner: string;
  ownerInitials: string;
  wait: string;
  unread: number;
  status: ConversationStatus;
  reviewed: boolean;
  slaPaused: boolean;
  online?: boolean;
};

type Message = {
  id: string;
  author: MessageAuthor;
  authorName: string;
  body: string;
  time: string;
  edited?: boolean;
  sequence?: string;
};

const conversations: Conversation[] = [
  {
    id: "mariana-alves",
    name: "Mariana Alves",
    initials: "MA",
    phone: "+55 11 99842-6130",
    channel: "WhatsApp",
    time: "14:32",
    preview: "Perfeito! Consegue me enviar a proposta com essas condições?",
    phase: "Proposta",
    commercialStatus: "Negociação",
    score: "8,7",
    signal: "Quente",
    owner: "Marina Costa",
    ownerInitials: "MC",
    wait: "12 min",
    unread: 2,
    status: "open",
    reviewed: true,
    slaPaused: true,
    online: true,
  },
  {
    id: "carlos-mendes",
    name: "Carlos Mendes",
    initials: "CM",
    phone: "@carlosmendes",
    channel: "Instagram",
    time: "14:18",
    preview: "Tenho interesse no plano para equipes. Como funciona?",
    phase: "Qualificação",
    commercialStatus: "Novo contato",
    score: "7,4",
    signal: "Morno",
    owner: "João Pedro",
    ownerInitials: "JP",
    wait: "28 min",
    unread: 1,
    status: "waiting",
    reviewed: false,
    slaPaused: false,
  },
  {
    id: "fernanda-lima",
    name: "Fernanda Lima",
    initials: "FL",
    phone: "+55 21 97654-1088",
    channel: "WhatsApp",
    time: "13:56",
    preview: "Obrigada pelo retorno, já recebi o contrato!",
    phase: "Fechamento",
    commercialStatus: "Ganho",
    score: "9,2",
    signal: "Quente",
    owner: "Marina Costa",
    ownerInitials: "MC",
    wait: "—",
    unread: 0,
    status: "closed",
    reviewed: true,
    slaPaused: false,
  },
  {
    id: "rafael-torres",
    name: "Rafael Torres",
    initials: "RT",
    phone: "Visitante #2841",
    channel: "Webchat",
    time: "13:41",
    preview: "Preciso falar com um consultor sobre integração.",
    phase: "Triagem",
    commercialStatus: "Em avaliação",
    score: "5,8",
    signal: "Frio",
    owner: "Não atribuído",
    ownerInitials: "NA",
    wait: "7 min",
    unread: 3,
    status: "open",
    reviewed: false,
    slaPaused: false,
    online: true,
  },
  {
    id: "juliana-ribeiro",
    name: "Juliana Ribeiro",
    initials: "JR",
    phone: "+55 11 98531-4472",
    channel: "WhatsApp",
    time: "13:22",
    preview: "Vou conversar com meu sócio e te retorno hoje.",
    phase: "Proposta",
    commercialStatus: "Negociação",
    score: "7,9",
    signal: "Morno",
    owner: "João Pedro",
    ownerInitials: "JP",
    wait: "42 min",
    unread: 0,
    status: "waiting",
    reviewed: true,
    slaPaused: true,
  },
  {
    id: "eduardo-santos",
    name: "Eduardo Santos",
    initials: "ES",
    phone: "@eduardosantos",
    channel: "Instagram",
    time: "12:58",
    preview: "Qual é o prazo médio para começar a usar?",
    phase: "Qualificação",
    commercialStatus: "Novo contato",
    score: "8,1",
    signal: "Quente",
    owner: "Marina Costa",
    ownerInitials: "MC",
    wait: "4 min",
    unread: 1,
    status: "open",
    reviewed: false,
    slaPaused: false,
  },
  {
    id: "beatriz-martins",
    name: "Beatriz Martins",
    initials: "BM",
    phone: "Visitante #2836",
    channel: "Webchat",
    time: "12:34",
    preview: "Consegui resolver por aqui, muito obrigada!",
    phase: "Triagem",
    commercialStatus: "Sem interesse",
    score: "6,5",
    signal: "Frio",
    owner: "João Pedro",
    ownerInitials: "JP",
    wait: "—",
    unread: 0,
    status: "closed",
    reviewed: true,
    slaPaused: false,
  },
  {
    id: "lucas-ferreira",
    name: "Lucas Ferreira",
    initials: "LF",
    phone: "+55 31 99126-7704",
    channel: "WhatsApp",
    time: "11:47",
    preview: "Podemos fechar com o formato anual, então.",
    phase: "Fechamento",
    commercialStatus: "Negociação",
    score: "8,9",
    signal: "Quente",
    owner: "Marina Costa",
    ownerInitials: "MC",
    wait: "19 min",
    unread: 0,
    status: "open",
    reviewed: true,
    slaPaused: false,
  },
  {
    id: "camila-nunes",
    name: "Camila Nunes",
    initials: "CN",
    phone: "@camilanunes",
    channel: "Instagram",
    time: "11:12",
    preview: "Vocês atendem empresas de outros estados?",
    phase: "Qualificação",
    commercialStatus: "Novo contato",
    score: "7,1",
    signal: "Morno",
    owner: "Não atribuído",
    ownerInitials: "NA",
    wait: "31 min",
    unread: 2,
    status: "waiting",
    reviewed: false,
    slaPaused: false,
  },
];

const marianaMessages: Message[] = [
  {
    id: "m1",
    author: "contact",
    authorName: "Mariana Alves",
    body: "Oi, Marina! Consegui alinhar a conversa com o nosso time por aqui.",
    time: "14:06",
  },
  {
    id: "m2",
    author: "automation",
    authorName: "Assistente Nexo",
    body: "Olá, Mariana! Sua solicitação está com a Marina. Vou avisá-la que você respondeu.",
    time: "14:06",
    sequence: "Fluxo Comercial · Etapa 3",
  },
  {
    id: "m3",
    author: "human",
    authorName: "Marina Costa",
    body: "Que ótimo, Mariana! Ficaram com alguma dúvida sobre a proposta que enviei?",
    time: "14:10",
  },
  {
    id: "m4",
    author: "contact",
    authorName: "Mariana Alves",
    body: "Só sobre a quantidade de usuários. Se precisarmos incluir mais duas pessoas no próximo mês, conseguimos fazer isso?",
    time: "14:12",
  },
  {
    id: "m5",
    author: "human",
    authorName: "Marina Costa",
    body: "Conseguimos sim! A inclusão pode ser feita diretamente pelo administrador, e o valor é ajustado proporcionalmente na próxima fatura.",
    time: "14:14",
    edited: true,
  },
  {
    id: "m6",
    author: "contact",
    authorName: "Mariana Alves",
    body: "Ah, isso ajuda bastante. E as condições que você passou ficam válidas até quando?",
    time: "14:18",
  },
  {
    id: "m7",
    author: "human",
    authorName: "Marina Costa",
    body: "Consigo manter essas condições até sexta-feira. Vou deixar tudo registrado na proposta para ficar mais claro.",
    time: "14:20",
  },
  {
    id: "m8",
    author: "automation",
    authorName: "Assistente Nexo",
    body: "Registrei o interesse na proposta comercial e pausei o tempo de espera enquanto o cliente analisa as informações.",
    time: "14:26",
    sequence: "Fluxo Comercial · Pausa de SLA",
  },
  {
    id: "m9",
    author: "contact",
    authorName: "Mariana Alves",
    body: "Perfeito! Consegue me enviar a proposta com essas condições?",
    time: "14:32",
  },
];

const earlierMarianaMessages: Message[] = [
  {
    id: "m0a",
    author: "contact",
    authorName: "Mariana Alves",
    body: "Bom dia! Gostaria de revisar alguns detalhes da proposta comercial.",
    time: "09:18",
  },
  {
    id: "m0b",
    author: "human",
    authorName: "Marina Costa",
    body: "Bom dia, Mariana! Claro, estou à disposição. Vou abrir a proposta por aqui.",
    time: "09:24",
  },
];

const statusOptions = [
  { value: "all", label: "Todas" },
  { value: "open", label: "Em andamento" },
  { value: "waiting", label: "Aguardando" },
  { value: "closed", label: "Finalizadas" },
];

function ChannelIcon({ channel, className }: { channel: Channel; className?: string }) {
  if (channel === "Instagram") return <Instagram className={className} aria-hidden="true" />;
  if (channel === "Webchat") return <MonitorDot className={className} aria-hidden="true" />;
  return <MessageCircle className={className} aria-hidden="true" />;
}

function Avatar({
  initials,
  online,
  selected,
  size = "default",
}: {
  initials: string;
  online?: boolean | undefined;
  selected?: boolean;
  size?: "default" | "large";
}) {
  return (
    <span className="relative shrink-0" aria-hidden="true">
      <span
        className={cn(
          "flex items-center justify-center rounded-full bg-avatar font-semibold tracking-tight text-avatar-foreground ring-1 ring-inset ring-foreground/5",
          size === "large" ? "size-12 text-sm" : "size-10 text-xs",
          selected && "bg-primary text-primary-foreground ring-primary/10",
        )}
      >
        {initials}
      </span>
      {online ? (
        <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-card bg-online" />
      ) : null}
    </span>
  );
}

function SignalDot({ signal }: { signal: Conversation["signal"] }) {
  return (
    <span
      className={cn(
        "inline-block size-1.5 shrink-0 rounded-full",
        signal === "Quente" && "bg-signal-hot",
        signal === "Morno" && "bg-signal-warm",
        signal === "Frio" && "bg-signal-cold",
      )}
      aria-hidden="true"
    />
  );
}

function genericMessages(conversation: Conversation): Message[] {
  return [
    {
      id: `${conversation.id}-1`,
      author: "contact",
      authorName: conversation.name,
      body: "Olá! Gostaria de entender melhor as opções disponíveis para a minha empresa.",
      time: "13:38",
    },
    {
      id: `${conversation.id}-2`,
      author: "automation",
      authorName: "Assistente Nexo",
      body: "Recebemos sua mensagem. Já direcionamos o atendimento para o time comercial.",
      time: "13:39",
      sequence: "Fluxo de Entrada · Etapa 1",
    },
    {
      id: `${conversation.id}-3`,
      author: "human",
      authorName: conversation.owner,
      body: "Oi! Obrigado pelo contato. Vou verificar essas informações e te ajudar com os próximos passos.",
      time: "13:46",
    },
    {
      id: `${conversation.id}-4`,
      author: "contact",
      authorName: conversation.name,
      body: conversation.preview,
      time: conversation.time,
    },
  ];
}

function MessageBubble({ message }: { message: Message }) {
  const isContact = message.author === "contact";
  const isAutomation = message.author === "automation";

  return (
    <article className={cn("flex w-full", isContact ? "justify-start" : "justify-end")}>
      <div className={cn("max-w-[88%] sm:max-w-[76%]", !isContact && "flex flex-col items-end")}>
        <div
          className={cn(
            "mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-medium text-muted-foreground",
            !isContact && "justify-end",
          )}
        >
          {isAutomation ? <Bot className="size-3.5 text-automation" aria-hidden="true" /> : null}
          <span>{message.authorName}</span>
          {message.author === "human" ? (
            <span className="text-muted-foreground/70">· Humano</span>
          ) : null}
          {isAutomation ? <span className="text-automation">· Automação</span> : null}
        </div>
        <div
          className={cn(
            "rounded-2xl border px-4 py-3 text-[13px] leading-relaxed shadow-message",
            isContact && "rounded-tl-md border-border/80 bg-card text-card-foreground",
            message.author === "human" &&
              "rounded-tr-md border-human-message-border bg-human-message text-human-message-foreground",
            isAutomation &&
              "rounded-tr-md border-automation-message-border bg-automation-message text-automation-message-foreground",
          )}
        >
          <p>{message.body}</p>
          <div
            className={cn(
              "mt-2 flex items-center gap-2 text-[10px] text-muted-foreground",
              isContact ? "justify-start" : "justify-end",
            )}
          >
            {message.edited ? <span className="italic">editada</span> : null}
            <time>{message.time}</time>
            {message.author === "human" ? (
              <CheckCheck className="size-3.5 text-primary" aria-label="Mensagem lida" />
            ) : null}
          </div>
        </div>
        {message.sequence ? (
          <div className="mt-1.5 flex items-center gap-1 px-1 text-[10px] text-muted-foreground">
            <Workflow className="size-3" aria-hidden="true" />
            <span>{message.sequence}</span>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function AppSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[72px] flex-col items-center border-r border-sidebar-border bg-sidebar py-5 lg:flex">
      <div className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
        <MessageSquareText className="size-5" aria-hidden="true" />
      </div>
      <nav className="mt-10 flex flex-col items-center gap-2" aria-label="Navegação principal">
        <span className="flex size-11 items-center justify-center rounded-xl text-sidebar-foreground/55">
          <LayoutDashboard className="size-5" aria-hidden="true" />
        </span>
        <span className="flex size-11 items-center justify-center rounded-xl text-sidebar-foreground/55">
          <UsersRound className="size-5" aria-hidden="true" />
        </span>
        <span
          className="relative flex size-11 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar-primary-foreground"
          aria-current="page"
          aria-label="Monitor de conversas"
        >
          <MessageSquareText className="size-5" aria-hidden="true" />
          <span className="absolute -right-[15px] h-6 w-0.5 rounded-full bg-sidebar-primary" />
        </span>
        <span className="flex size-11 items-center justify-center rounded-xl text-sidebar-foreground/55">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
      </nav>
      <span className="mt-auto flex size-11 items-center justify-center rounded-xl text-sidebar-foreground/55">
        <Settings2 className="size-5" aria-hidden="true" />
      </span>
      <span className="mt-3 flex size-9 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-foreground ring-1 ring-sidebar-border">
        MC
      </span>
    </aside>
  );
}

function AppHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 sm:px-5 lg:px-7">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground lg:hidden">
          <MessageSquareText className="size-5" aria-hidden="true" />
        </div>
        <div>
          <div className="text-[15px] font-bold tracking-tight text-foreground">nexo</div>
          <div className="hidden text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase sm:block">
            Central de atendimento
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1 sm:gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Central de ajuda"
          className="text-muted-foreground"
        >
          <CircleHelp className="size-[18px]" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notificações"
          className="relative text-muted-foreground"
        >
          <BellRing className="size-[18px]" />
          <span className="absolute top-2 right-2 size-1.5 rounded-full bg-primary" />
        </Button>
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <div className="hidden text-right sm:block">
          <div className="text-xs font-semibold text-foreground">Marina Costa</div>
          <div className="text-[10px] text-muted-foreground">Equipe comercial</div>
        </div>
        <span className="flex size-9 items-center justify-center rounded-full bg-avatar text-xs font-semibold text-avatar-foreground">
          MC
        </span>
      </div>
    </header>
  );
}

export function MonitorPage({
  search,
  onSearchChange,
}: {
  search: MonitorSearch;
  onSearchChange: (search: MonitorSearch) => void;
}) {
  const [selectedId, setSelectedId] = useState("mariana-alves");
  const [mobileDetail, setMobileDetail] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showEarlier, setShowEarlier] = useState(false);
  const [slaOverrides, setSlaOverrides] = useState<Record<string, boolean>>({});
  const [historyOpen, setHistoryOpen] = useState(false);
  const [contactPanelOpen, setContactPanelOpen] = useState(false);
  const [commercialStatusOverrides, setCommercialStatusOverrides] = useState<
    Record<string, ContactCommercialStatus>
  >({});

  const handleCommercialStatusChange = useCallback(
    (commercialStatus: ContactCommercialStatus) => {
      setCommercialStatusOverrides((current) => {
        if (current[selectedId] === commercialStatus) return current;
        return { ...current, [selectedId]: commercialStatus };
      });
    },
    [selectedId],
  );

  const query = search.q ?? "";
  const status = search.status ?? "all";
  const phase = search.fase ?? "all";

  const filteredConversations = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return conversations.filter((conversation) => {
      const matchesQuery =
        !normalizedQuery ||
        `${conversation.name} ${conversation.preview} ${conversation.phone}`
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedQuery);
      const matchesStatus = status === "all" || conversation.status === status;
      const matchesPhase = phase === "all" || conversation.phase === phase;
      return matchesQuery && matchesStatus && matchesPhase;
    });
  }, [phase, query, status]);

  const selectedConversationBase =
    conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0];

  if (!selectedConversationBase) return null;

  const selectedConversation = {
    ...selectedConversationBase,
    commercialStatus:
      commercialStatusOverrides[selectedConversationBase.id] ??
      selectedConversationBase.commercialStatus,
  };
  const slaPaused = slaOverrides[selectedConversation.id] ?? selectedConversation.slaPaused;
  const selectedMessages =
    selectedConversation.id === "mariana-alves"
      ? marianaMessages
      : genericMessages(selectedConversation);
  const visibleMessages =
    showEarlier && selectedConversation.id === "mariana-alves"
      ? [...earlierMarianaMessages, ...selectedMessages]
      : selectedMessages;
  const visibleConversations = filteredConversations.slice(0, visibleCount);
  const hasFilters = Boolean(query) || status !== "all" || phase !== "all";

  const updateFilters = (changes: MonitorSearch) => {
    onSearchChange({ ...search, ...changes });
  };

  const selectConversation = (id: string) => {
    setSelectedId(id);
    setMobileDetail(true);
    setHistoryOpen(false);
    setShowEarlier(false);
    setContactPanelOpen(false);
  };

  const loadMoreConversations = () => {
    setLoadingConversations(true);
    window.setTimeout(() => {
      setVisibleCount((count) => count + 3);
      setLoadingConversations(false);
    }, 550);
  };

  const loadEarlierMessages = () => {
    setLoadingMessages(true);
    window.setTimeout(() => {
      setShowEarlier(true);
      setLoadingMessages(false);
    }, 550);
  };

  const clearFilters = () => {
    onSearchChange({});
    setVisibleCount(6);
  };

  return (
    <div className="h-dvh min-h-[640px] overflow-hidden bg-background text-foreground">
      <AppSidebar />
      <div className="flex h-full flex-col lg:pl-[72px]">
        <AppHeader />
        <main className="flex min-h-0 flex-1 flex-col px-3 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-5 lg:px-7 lg:pb-6">
          <div className="mb-4 flex shrink-0 items-end justify-between gap-4 sm:mb-5">
            <div>
              <div className="mb-1 flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                <span>Atendimento</span>
                <span aria-hidden="true">/</span>
                <span className="text-foreground">Monitor</span>
              </div>
              <h1 className="text-xl font-bold tracking-[-0.025em] text-foreground sm:text-2xl">
                Monitor de conversas
              </h1>
              <p className="mt-1 hidden text-xs text-muted-foreground sm:block">
                Acompanhe cada atendimento com clareza e contexto.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-[11px] font-medium text-muted-foreground shadow-xs">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-online opacity-40" />
                <span className="relative inline-flex size-2 rounded-full bg-online" />
              </span>
              Atualizado agora
            </div>
          </div>

          <section className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden rounded-2xl border bg-card shadow-panel lg:grid-cols-[370px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)_320px] 2xl:grid-cols-[400px_minmax(0,1fr)_360px]">
            <aside
              className={cn(
                "min-h-0 flex-col border-r bg-card lg:flex",
                mobileDetail ? "hidden" : "flex",
              )}
              aria-label="Lista de conversas"
            >
              <div className="shrink-0 space-y-3 border-b p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_132px] gap-2">
                  <label className="relative block min-w-0">
                    <span className="sr-only">Buscar conversas</span>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      value={query}
                      onChange={(event) => updateFilters({ q: event.target.value || undefined })}
                      placeholder="Buscar conversa..."
                      className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-xs text-foreground shadow-none transition-colors outline-hidden placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-ring/20"
                    />
                  </label>
                  <Select
                    value={phase}
                    onValueChange={(value) =>
                      updateFilters({ fase: value === "all" ? undefined : value })
                    }
                  >
                    <SelectTrigger
                      aria-label="Filtrar por fase"
                      className="h-10 rounded-lg bg-background px-3 text-xs shadow-none focus:ring-2 focus:ring-ring/20"
                    >
                      <SelectValue placeholder="Fase" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as fases</SelectItem>
                      <SelectItem value="Triagem">Triagem</SelectItem>
                      <SelectItem value="Qualificação">Qualificação</SelectItem>
                      <SelectItem value="Proposta">Proposta</SelectItem>
                      <SelectItem value="Fechamento">Fechamento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div
                  className="scrollbar-none flex gap-1.5 overflow-x-auto pb-0.5"
                  aria-label="Filtrar por situação"
                >
                  {statusOptions.map((option) => {
                    const active = status === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          updateFilters({
                            status: option.value === "all" ? undefined : option.value,
                          })
                        }
                        className={cn(
                          "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border bg-background text-muted-foreground hover:border-primary/25 hover:bg-accent hover:text-foreground",
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between px-4 pt-3 pb-1">
                <h2 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  Conversas recentes
                </h2>
                <span className="text-[10px] text-muted-foreground">
                  {filteredConversations.length}{" "}
                  {filteredConversations.length === 1 ? "resultado" : "resultados"}
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">
                {visibleConversations.length > 0 ? (
                  <div className="space-y-1.5">
                    {visibleConversations.map((conversation) => {
                      const selected = conversation.id === selectedConversation.id;
                      return (
                        <button
                          key={conversation.id}
                          type="button"
                          onClick={() => selectConversation(conversation.id)}
                          aria-pressed={selected}
                          className={cn(
                            "group relative w-full rounded-xl border p-3 text-left transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                            selected
                              ? "border-primary/20 bg-selection shadow-xs"
                              : "border-transparent hover:border-border/80 hover:bg-accent/65",
                          )}
                        >
                          {selected ? (
                            <span className="absolute top-5 bottom-5 -left-[9px] w-[3px] rounded-full bg-primary" />
                          ) : null}
                          <div className="flex items-start gap-3">
                            <Avatar
                              initials={conversation.initials}
                              online={conversation.online}
                              selected={selected}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="min-w-0 flex-1 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                                  {conversation.name}
                                </h3>
                                <time className="shrink-0 text-[10px] font-medium text-muted-foreground">
                                  {conversation.time}
                                </time>
                                {conversation.unread > 0 ? (
                                  <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                                    {conversation.unread}
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-1 line-clamp-1 text-[11px] leading-4 text-muted-foreground">
                                {conversation.preview}
                              </p>
                              <div className="mt-2.5 flex items-center gap-2 text-[10px]">
                                <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-secondary px-1.5 py-1 font-medium text-secondary-foreground">
                                  <ChannelIcon
                                    channel={conversation.channel}
                                    className="size-3 shrink-0"
                                  />
                                  <span className="truncate">{conversation.phase}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 whitespace-nowrap text-muted-foreground">
                                  <SignalDot signal={conversation.signal} />
                                  {conversation.signal}
                                </span>
                                <span className="ml-auto inline-flex shrink-0 items-center gap-1 font-medium text-foreground">
                                  <Star
                                    className="size-3 fill-warning text-warning"
                                    aria-hidden="true"
                                  />
                                  {conversation.score}
                                </span>
                              </div>
                              <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <UserRound className="size-3" aria-hidden="true" />
                                  <span className="max-w-[110px] truncate">
                                    {conversation.owner}
                                  </span>
                                </span>
                                <span
                                  className={cn(
                                    "flex items-center gap-1",
                                    conversation.status === "waiting" && "font-medium text-warning",
                                  )}
                                >
                                  <Clock3 className="size-3" aria-hidden="true" />
                                  {conversation.wait === "—"
                                    ? "Sem espera"
                                    : `Espera ${conversation.wait}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex h-full min-h-64 flex-col items-center justify-center px-6 text-center">
                    <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                      <SearchX className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-semibold">Nenhuma conversa encontrada</h3>
                    <p className="mt-1.5 max-w-56 text-xs leading-5 text-muted-foreground">
                      Tente buscar outro nome ou remover alguns dos filtros selecionados.
                    </p>
                    {hasFilters ? (
                      <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>
                        Limpar filtros
                      </Button>
                    ) : null}
                  </div>
                )}
              </div>

              {visibleCount < filteredConversations.length ? (
                <div className="shrink-0 border-t p-3">
                  <Button
                    variant="ghost"
                    className="h-9 w-full text-xs text-muted-foreground hover:text-foreground"
                    onClick={loadMoreConversations}
                    disabled={loadingConversations}
                  >
                    {loadingConversations ? (
                      <LoaderCircle className="animate-spin" aria-hidden="true" />
                    ) : (
                      <ChevronDown aria-hidden="true" />
                    )}
                    {loadingConversations ? "Carregando conversas..." : "Carregar mais conversas"}
                  </Button>
                </div>
              ) : null}
            </aside>

            <section
              className={cn(
                "min-w-0 flex-col bg-conversation lg:flex",
                mobileDetail ? "flex min-h-0" : "hidden",
              )}
              aria-label={`Conversa com ${selectedConversation.name}`}
            >
              <header className="shrink-0 border-b bg-card px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="-ml-2 shrink-0 lg:hidden"
                    aria-label="Voltar para a lista de conversas"
                    onClick={() => setMobileDetail(false)}
                  >
                    <ArrowLeft />
                  </Button>
                  <Avatar
                    initials={selectedConversation.initials}
                    online={selectedConversation.online}
                    size="large"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h2 className="truncate text-[16px] font-bold tracking-[-0.02em] text-foreground">
                        {selectedConversation.name}
                      </h2>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                          selectedConversation.reviewed
                            ? "bg-success-soft text-success"
                            : "bg-secondary text-muted-foreground",
                        )}
                      >
                        {selectedConversation.reviewed ? (
                          <Check className="size-3" />
                        ) : (
                          <History className="size-3" />
                        )}
                        {selectedConversation.reviewed ? "Revisada" : "Revisão pendente"}
                      </span>
                    </div>
                    <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                      <ChannelIcon
                        channel={selectedConversation.channel}
                        className="size-3.5 shrink-0 text-primary"
                      />
                      <span>{selectedConversation.channel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{selectedConversation.phone}</span>
                    </div>
                  </div>
                  <Button
                    variant={slaPaused ? "default" : "outline"}
                    size="sm"
                    className="hidden shrink-0 sm:inline-flex"
                    onClick={() =>
                      setSlaOverrides((current) => ({
                        ...current,
                        [selectedConversation.id]: !slaPaused,
                      }))
                    }
                  >
                    {slaPaused ? <Play /> : <Pause />}
                    {slaPaused ? "Retomar SLA" : "Pausar SLA"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground xl:hidden"
                    aria-label="Abrir informações do contato"
                    onClick={() => setContactPanelOpen(true)}
                  >
                    <UserRound />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hidden shrink-0 text-muted-foreground sm:flex"
                    aria-label="Mais opções"
                  >
                    <MoreHorizontal />
                  </Button>
                </div>
              </header>

              <dl className="grid shrink-0 grid-cols-2 border-b bg-card sm:grid-cols-3 2xl:grid-cols-6">
                {[
                  { label: "Etapa", value: selectedConversation.phase },
                  { label: "Situação comercial", value: selectedConversation.commercialStatus },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="min-w-0 border-r border-b px-4 py-3 last:border-r-0 sm:border-b-0"
                  >
                    <dt className="text-[9px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      {item.label}
                    </dt>
                    <dd className="mt-1 truncate text-xs font-semibold text-foreground">
                      {item.value}
                    </dd>
                  </div>
                ))}
                <div className="border-r border-b px-4 py-3 sm:border-b-0">
                  <dt className="text-[9px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Nota
                  </dt>
                  <dd className="mt-1 flex items-center gap-1 text-xs font-semibold">
                    <Star className="size-3.5 fill-warning text-warning" aria-hidden="true" />
                    {selectedConversation.score}
                    <span className="font-normal text-muted-foreground">/ 10</span>
                  </dd>
                </div>
                <div className="border-r px-4 py-3">
                  <dt className="text-[9px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Sinal
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                    <SignalDot signal={selectedConversation.signal} />
                    {selectedConversation.signal}
                  </dd>
                </div>
                <div className="border-r px-4 py-3">
                  <dt className="text-[9px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Responsável
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                    <span className="flex size-4 items-center justify-center rounded-full bg-avatar text-[7px] text-avatar-foreground">
                      {selectedConversation.ownerInitials}
                    </span>
                    <span className="truncate">{selectedConversation.owner}</span>
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-[9px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Espera
                  </dt>
                  <dd
                    className={cn(
                      "mt-1 flex items-center gap-1 text-xs font-semibold",
                      slaPaused && "text-warning",
                    )}
                  >
                    <Clock3 className="size-3.5" aria-hidden="true" />
                    {selectedConversation.wait}
                  </dd>
                </div>
              </dl>

              <div
                className={cn(
                  "shrink-0 border-b px-4 py-3 sm:px-5",
                  slaPaused ? "bg-warning-soft" : "bg-success-soft/65",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      slaPaused ? "bg-warning/12 text-warning" : "bg-success/10 text-success",
                    )}
                  >
                    {slaPaused ? <Pause className="size-4" /> : <Clock3 className="size-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="text-xs font-semibold text-foreground">
                        {slaPaused ? "SLA pausado" : "SLA em andamento"}
                      </h3>
                      <span className="text-[10px] text-muted-foreground">
                        {slaPaused
                          ? "Hoje, às 14:26 · por Marina Costa"
                          : "O tempo de espera está sendo contabilizado"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
                      {slaPaused ? (
                        <>
                          <span className="font-medium text-foreground">Motivo:</span> Aguardando
                          confirmação do cliente sobre a proposta.
                        </>
                      ) : (
                        "Retome o atendimento dentro do prazo previsto para este contato."
                      )}
                    </p>
                    {historyOpen && slaPaused ? (
                      <div className="mt-3 space-y-2 border-l border-warning/30 pl-3 text-[10px] text-muted-foreground">
                        <p>
                          <span className="font-medium text-foreground">14:26</span> · Pausado por
                          Marina Costa
                        </p>
                        <p>
                          <span className="font-medium text-foreground">13:58</span> · Retomado
                          automaticamente após nova mensagem
                        </p>
                        <p>
                          <span className="font-medium text-foreground">13:41</span> · Pausado para
                          validação interna
                        </p>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {slaPaused ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="hidden h-8 px-2 text-[11px] md:inline-flex"
                        onClick={() => setHistoryOpen((open) => !open)}
                      >
                        <History className="size-3.5" />
                        {historyOpen ? "Ocultar" : "Ver histórico"}
                      </Button>
                    ) : null}
                    <Button
                      variant={slaPaused ? "outline" : "ghost"}
                      size="sm"
                      className="h-8 bg-card/70 px-2.5 text-[11px]"
                      onClick={() =>
                        setSlaOverrides((current) => ({
                          ...current,
                          [selectedConversation.id]: !slaPaused,
                        }))
                      }
                    >
                      {slaPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                      {slaPaused ? "Retomar" : "Pausar"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto bg-conversation px-4 py-5 sm:px-6">
                <div className="mx-auto max-w-[760px]">
                  {!showEarlier ? (
                    <div className="mb-5 flex justify-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-full bg-card/80 px-3 text-[10px] text-muted-foreground shadow-xs hover:bg-card hover:text-foreground"
                        onClick={loadEarlierMessages}
                        disabled={loadingMessages}
                      >
                        {loadingMessages ? (
                          <LoaderCircle className="size-3.5 animate-spin" />
                        ) : (
                          <History className="size-3.5" />
                        )}
                        {loadingMessages
                          ? "Carregando mensagens..."
                          : "Carregar mensagens anteriores"}
                      </Button>
                    </div>
                  ) : null}
                  <div className="mb-5 flex items-center gap-3" aria-label="Mensagens de hoje">
                    <span className="h-px flex-1 bg-border/80" />
                    <span className="rounded-full border bg-card px-3 py-1 text-[9px] font-semibold tracking-[0.08em] text-muted-foreground uppercase shadow-xs">
                      Hoje, 18 de dezembro
                    </span>
                    <span className="h-px flex-1 bg-border/80" />
                  </div>
                  <div className="space-y-4">
                    {visibleMessages.map((message) => (
                      <MessageBubble key={message.id} message={message} />
                    ))}
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                    <CheckCheck className="size-3.5 text-primary" aria-hidden="true" />
                    Conversa sincronizada às 14:32
                  </div>
                </div>
              </div>
            </section>

            {contactPanelOpen ? (
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                className="fixed inset-0 z-40 bg-foreground/20 xl:hidden"
                onClick={() => setContactPanelOpen(false)}
              />
            ) : null}
            <ContactProfilePanel
              key={selectedConversation.id}
              contactId={selectedConversation.id}
              contactName={selectedConversation.name}
              messages={visibleMessages.map((message) => ({
                author: message.author,
                authorName: message.authorName,
                body: message.body,
              }))}
              onCommercialStatusChange={handleCommercialStatusChange}
              onClose={() => setContactPanelOpen(false)}
              className={cn(
                contactPanelOpen
                  ? "fixed inset-y-0 right-0 z-50 flex w-[min(88vw,360px)] shadow-panel"
                  : "hidden",
                "xl:relative xl:inset-y-auto xl:right-auto xl:z-auto xl:flex xl:w-auto xl:shadow-none",
              )}
            />
          </section>
        </main>
      </div>
    </div>
  );
}
