// Helpers compartilhados de captura de lead (formato Respondi/Make).
// Usados tanto pelo NativeLeadForm (formulário da seção) quanto pelo
// WhatsAppWidget (botão flutuante). Centraliza países/máscara, UTMs e a
// montagem do payload para garantir a MESMA estrutura nos dois fluxos —
// a diferenciação entre origens é feita apenas pelo form_id/form_name.

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid", // clique do Google vindo de app iOS
  "wbraid", // clique do Google na web aberto a partir de app iOS
  "fbclid",
] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type Utms = Record<UtmKey, string>;

// ── Países (DDI + ISO p/ bandeira + máscara) ──────────────────────────────────────

export interface Country {
  code: string; // DDI sem "+"
  iso: string; // ISO 3166-1 alpha-2 (seleciona a bandeira em CountryFlag)
  name: string;
  mask: string; // "#" = dígito; usado para formatar o número local
  minDigits: number; // mínimo de dígitos do número local p/ validar
}

export const COUNTRIES: Country[] = [
  { code: "55", iso: "BR", name: "Brasil", mask: "(##) #####-####", minDigits: 11 },
  { code: "1", iso: "US", name: "Estados Unidos", mask: "(###) ###-####", minDigits: 10 },
  { code: "351", iso: "PT", name: "Portugal", mask: "### ### ###", minDigits: 9 },
  { code: "44", iso: "GB", name: "Reino Unido", mask: "##### ######", minDigits: 10 },
  { code: "34", iso: "ES", name: "Espanha", mask: "### ## ## ##", minDigits: 9 },
  { code: "54", iso: "AR", name: "Argentina", mask: "## ####-####", minDigits: 10 },
  { code: "52", iso: "MX", name: "México", mask: "## #### ####", minDigits: 10 },
  { code: "244", iso: "AO", name: "Angola", mask: "### ### ###", minDigits: 9 },
];

export const DEFAULT_COUNTRY = COUNTRIES[0]; // Brasil

// Aplica a máscara do país sobre os dígitos crus
export function applyPhoneMask(digits: string, mask: string): string {
  let out = "";
  let di = 0;
  for (const ch of mask) {
    if (di >= digits.length) break;
    if (ch === "#") {
      out += digits[di];
      di++;
    } else out += ch;
  }
  return out;
}

export function maxDigitsOf(mask: string): number {
  return (mask.match(/#/g) || []).length;
}

// Normaliza o que o usuário digita/cola no campo de número LOCAL.
//
// Corrige o erro comum de repetir o DDI dentro do campo (ele já está no seletor
// ao lado). Antes, o campo simplesmente cortava no máximo da máscara: "55" +
// "35999935012" virava "55359999350" — 11 dígitos, passava na validação de
// comprimento e chegava truncado no CRM (caso real de lead perdido).
//
// Só remove o DDI quando o total EXCEDE o máximo da máscara — assim um DDD que
// coincide com o DDI (55 = Santa Maria/RS) nunca é corrompido, porque um número
// legítimo desses tem exatamente 11 dígitos e não entra nesta condição.
export function normalizePhoneDigits(raw: string, country: Country): string {
  let d = raw.replace(/\D/g, "");
  const max = maxDigitsOf(country.mask);
  if (d.length > max && d.startsWith(country.code)) {
    d = d.slice(country.code.length);
  }
  return d.slice(0, max);
}

// Valida o número LOCAL (só dígitos, sem o DDI). Retorna a mensagem de erro ou
// null se válido. Usado igual no formulário nativo e no widget do WhatsApp.
//
// Brasil: exige CELULAR — DDD (2 díg.) + 9 + 8 díg. = 11 dígitos, com o "9" na
// 3ª posição. Além de garantir que é celular (o contato é por WhatsApp), essa
// regra é a segunda barreira contra número truncado por DDI repetido: qualquer
// coisa que empurre o 9 para fora da 3ª posição é rejeitada em vez de virar lead.
export function validatePhone(digits: string, country: Country): string | null {
  const d = digits.replace(/\D/g, "");
  if (d.length < country.minDigits) {
    return "Digite um telefone válido com DDD.";
  }
  if (country.code === "55" && (d.length !== 11 || d[2] !== "9")) {
    return "Confira o número: use DDD + 9 + número, sem o +55 (ex.: (11) 99999-9999).";
  }
  return null;
}

// ── Perguntas do formulário de captura ────────────────────────────────────────
// Fonte única: consumida pelo NativeLeadForm (multi-step interativo) e pelo
// LeadFormStatic (markup SSR com todas as perguntas). Manter aqui garante que o
// HTML servido e o formulário real nunca divirjam.

export type LeadQuestionType = "name" | "phone" | "text" | "textarea";

export interface LeadQuestion {
  id: string; // id interno e chave de dados
  title: string; // texto exibido e chave no payload (igual ao Respondi)
  type: LeadQuestionType;
  required: boolean;
  placeholder?: string;
}

export const LEAD_FORM_QUESTIONS: LeadQuestion[] = [
  { id: "nome", title: "Qual seu nome?", type: "name", required: true, placeholder: "Seu nome" },
  { id: "telefone", title: "WhatsApp/Telefone", type: "phone", required: true, placeholder: "(85) 99999-9999" },
  { id: "empresa", title: "Nome da empresa", type: "text", required: true, placeholder: "Nome da sua empresa" },
  {
    id: "sobre",
    title: "Opcional: Se quiser, nos conte mais sobre seu negócio!",
    type: "textarea",
    required: false,
    placeholder: "Conte um pouco sobre seu negócio…",
  },
];

// ── UTMs ──────────────────────────────────────────────────────────────────────

// A origem da visita fica guardada no navegador (90 dias): quem chega pelo
// anúncio, sai e volta depois direto ainda é atribuído ao anúncio. Uma nova
// chegada com UTM/clique substitui a anterior. Junto vão o site de onde a
// pessoa veio (referrer) e a página de entrada, com as UTMs.
const CHAVE_ORIGEM = "lema_origem_visita_v1";
const VALIDADE_ORIGEM_MS = 90 * 24 * 60 * 60 * 1000;

interface OrigemVisita {
  utms: Utms;
  referrer: string;
  pagina_entrada: string;
  em: number;
}

function referrerExterno(): string {
  if (typeof document === "undefined" || !document.referrer) return "";
  try {
    return new URL(document.referrer).host === window.location.host ? "" : document.referrer;
  } catch {
    return "";
  }
}

function lerOrigem(): OrigemVisita | null {
  try {
    const o = JSON.parse(window.localStorage.getItem(CHAVE_ORIGEM) || "null") as OrigemVisita | null;
    return o && Date.now() - o.em < VALIDADE_ORIGEM_MS ? o : null;
  } catch {
    return null;
  }
}

function gravarOrigem(o: OrigemVisita) {
  try {
    window.localStorage.setItem(CHAVE_ORIGEM, JSON.stringify(o));
  } catch {
    // navegação privada ou armazenamento cheio: segue só com a URL
  }
}

export function collectUtms(): Utms {
  const out = Object.fromEntries(UTM_KEYS.map((k) => [k, ""])) as Utms;
  if (typeof window === "undefined") return out;
  const p = new URLSearchParams(window.location.search);
  for (const k of UTM_KEYS) out[k] = p.get(k) || "";

  const salva = lerOrigem();
  if (UTM_KEYS.some((k) => out[k])) {
    gravarOrigem({ utms: out, referrer: referrerExterno(), pagina_entrada: window.location.href, em: Date.now() });
    return out;
  }
  if (salva) return { ...out, ...salva.utms };
  // visita sem UTM (orgânica/direta): guarda de onde veio, sem apagar nada
  gravarOrigem({ utms: out, referrer: referrerExterno(), pagina_entrada: window.location.href, em: Date.now() });
  return out;
}

// Site de onde a pessoa veio e a página em que entrou (para o CRM)
export function origemDaVisita(): { referrer: string; pagina_entrada: string } {
  if (typeof window === "undefined") return { referrer: "", pagina_entrada: "" };
  const o = lerOrigem();
  return {
    referrer: o?.referrer || referrerExterno(),
    pagina_entrada: o?.pagina_entrada || window.location.href,
  };
}

// Monta a query string apenas com as UTMs presentes (para anexar a redirects)
export function utmQueryString(utms: Utms): string {
  const p = new URLSearchParams();
  for (const k of UTM_KEYS) if (utms[k]) p.set(k, utms[k]);
  const s = p.toString();
  return s ? `?${s}` : "";
}

// ── Identificadores e timestamp ────────────────────────────────────────────────

export function genId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

// ── Payload (formato Respondi) ─────────────────────────────────────────────────

export interface PayloadQuestion {
  id: string;
  title: string;
  type: "name" | "phone" | "text" | "textarea";
}

// Monta o payload no formato Respondi (array com form/respondent).
// `formName`/`formId` permitem distinguir a origem (formulário vs. WhatsApp).
export function buildLeadPayload(opts: {
  formName: string;
  formId: string;
  questions: PayloadQuestion[];
  answers: Record<string, string>;
  utms: Utms;
  respondentId: string;
  phoneCountryCode: string;
  // Dados de deduplicação/atribuição (event_id do envio + cookies _fbp/_fbc).
  // Vão no topo do item, ao lado de form/respondent, sem alterar a estrutura
  // que o Make já mapeia. fbp/fbc só entram quando existirem.
  tracking?: { event_id: string; fbp?: string; fbc?: string };
}) {
  const { formName, formId, questions, answers, utms, respondentId, phoneCountryCode, tracking } = opts;
  const trackingFields = tracking
    ? {
        event_id: tracking.event_id,
        ...(tracking.fbp ? { fbp: tracking.fbp } : {}),
        ...(tracking.fbc ? { fbc: tracking.fbc } : {}),
      }
    : {};

  const answersMap: Record<string, string> = {};
  const rawAnswers: unknown[] = [];

  for (const q of questions) {
    const value = answers[q.id] || "";

    if (q.type === "phone") {
      const digits = value.replace(/\D/g, "");
      if (digits) answersMap[q.title] = `+${phoneCountryCode} ${digits}`;
      rawAnswers.push({
        question: { question_title: q.title, question_id: q.id, question_type: "phone" },
        answer: { country: phoneCountryCode, phone: digits },
      });
    } else {
      if (value) answersMap[q.title] = value;
      rawAnswers.push({
        question: { question_title: q.title, question_id: q.id, question_type: q.type },
        answer: value,
      });
    }
  }

  const origem = origemDaVisita();
  return [
    {
      form: { form_name: formName, form_id: formId },
      respondent: {
        status: "completed",
        date: nowStamp(),
        respondent_id: respondentId,
        answers: answersMap,
        raw_answers: rawAnswers,
        respondent_utms: utms,
      },
      ...trackingFields,
      ...(origem.referrer ? { referrer: origem.referrer } : {}),
      ...(origem.pagina_entrada ? { pagina_entrada: origem.pagina_entrada } : {}),
    },
  ];
}

// Envia ao proxy /api/lead (que reenvia ao Lema CRM). keepalive p/ sobreviver ao unload.
export async function sendLeadToWebhook(payload: unknown) {
  try {
    await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // silencioso: não bloquear a UX por falha de rede
  }
}

// Empurra evento pro dataLayer (GA4/Meta via GTM)
export function dl(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

// ── Dados de conversão para o GTM (Meta CAPI/Pixel e Google Ads) ───────────────
// A página só ENTREGA os dados ao dataLayer e ao /api/lead; quem envia às
// plataformas é o contêiner do GTM. Nada de fbq/gtag aqui.

export type LeadSource = "lp_diagnostico" | "whatsapp_widget";

export interface LeadUserData {
  phone_number: string; // E.164, ex.: +5585999999999
  first_name: string;
  last_name: string;
}

// Telefone em E.164 a partir do DDI do seletor + número local (só dígitos)
export function toE164(countryCode: string, localDigits: string): string {
  return `+${countryCode}${localDigits.replace(/\D/g, "")}`;
}

// Separa o nome no primeiro espaço: "Ana Maria Souza" → Ana / Maria Souza
export function splitName(full: string): { first_name: string; last_name: string } {
  const clean = full.trim().replace(/\s+/g, " ");
  const i = clean.indexOf(" ");
  if (i === -1) return { first_name: clean, last_name: "" };
  return { first_name: clean.slice(0, i), last_name: clean.slice(i + 1) };
}

export function buildUserData(fullName: string, countryCode: string, localDigits: string): LeadUserData {
  return { phone_number: toE164(countryCode, localDigits), ...splitName(fullName) };
}

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

// Cookies da Meta para deduplicação/atribuição no CAPI. Se _fbc ainda não
// existe (o Pixel só o grava depois) mas a URL tem fbclid, monta no formato
// oficial: fb.1.<timestamp em ms>.<fbclid>
export function getMetaCookies(): { fbp: string; fbc: string } {
  const fbp = readCookie("_fbp");
  let fbc = readCookie("_fbc");
  if (!fbc && typeof window !== "undefined") {
    const fbclid = new URLSearchParams(window.location.search).get("fbclid");
    if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
  }
  return { fbp, fbc };
}

// Push de conversão com eventCallback do GTM + fallback por tempo. `onDone`
// roda UMA vez: no callback do GTM (tags disparadas) ou ao fim do eventTimeout,
// o que vier primeiro. O fallback local cobre GTM bloqueado/não carregado, caso
// em que o eventCallback nunca é chamado; o guard cobre o GTM chamar o callback
// mais de uma vez (ex.: dois contêineres na página).
export const LEAD_EVENT_TIMEOUT_MS = 1500;

export function dlWithCallback(
  event: string,
  params: Record<string, unknown>,
  onDone: () => void,
  timeoutMs = LEAD_EVENT_TIMEOUT_MS
) {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    onDone();
  };
  const timer = setTimeout(finish, timeoutMs);
  dl(event, { ...params, eventCallback: finish, eventTimeout: timeoutMs });
}

// Limpa do dataLayer os dados do envio para não vazarem nos eventos seguintes
// (o modelo de dados do GTM mantém a última chave enviada).
export function clearLeadData() {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ user_data: undefined, event_id: undefined });
}

// Sequência de pushes de um envio de lead: evento próprio do fluxo
// (form_submit / whatsapp_lead) → generate_lead (com callback) → limpeza.
// Os dois eventos levam o MESMO event_id, que também vai no corpo do /api/lead,
// para o GTM/CAPI deduplicarem browser × servidor.
export function trackLeadSubmit(opts: {
  flowEvent: "form_submit" | "whatsapp_lead";
  formId: string;
  formName: string;
  eventId: string;
  userData: LeadUserData;
  leadSource: LeadSource;
  onDone: () => void;
}) {
  const { flowEvent, formId, formName, eventId, userData, leadSource, onDone } = opts;
  const shared = { event_id: eventId, user_data: userData, lead_source: leadSource };
  dl(flowEvent, { form_id: formId, form_name: formName, ...shared });
  dlWithCallback("generate_lead", { form_id: formId, ...shared }, onDone);
  clearLeadData();
}

// Sinal para o rodapé (e outros pontos) abrirem o widget de WhatsApp sem
// acoplar componentes: o widget escuta o evento e marca que está disponível.
export const OPEN_WHATSAPP_EVENT = "lema:open-whatsapp";

export function isWhatsAppWidgetReady(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.waWidget === "ready";
}
