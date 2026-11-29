import { NextRequest, NextResponse } from "next/server";

// Envia o lead ao Lema CRM (Hub Lema). A chave fica só no servidor, na
// variável de ambiente CRM_LEAD_CHAVE (Vercel). O corpo segue o formato que
// o formulário já monta (array com form/respondent + event_id/fbp/fbc); o
// Hub guarda tudo antes de qualquer regra, então nenhum lead se perde.
const HUB_URL =
  process.env.CRM_LEAD_URL || "https://mwlauiwnlqmtqjcqairy.supabase.co/functions/v1/crm-lead";

export async function POST(req: NextRequest) {
  try {
    const chave = process.env.CRM_LEAD_CHAVE;
    if (!chave) {
      console.error("CRM_LEAD_CHAVE não configurada");
      return NextResponse.json({ ok: false }, { status: 500 });
    }

    const body = await req.json();
    // página do envio; a página de entrada (com as UTMs) já vem no corpo
    const item = Array.isArray(body) ? body[0] : body;
    const referer = req.headers.get("referer");
    if (item && typeof item === "object") {
      if (!item.pagina && referer) item.pagina = referer;
      // IP e navegador de quem enviou: melhoram o casamento das conversões
      // no Meta/Google. Ficam só no registro bruto do CRM.
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
      const ua = req.headers.get("user-agent");
      if (ip) item.ip = ip;
      if (ua) item.user_agent = ua;
    }

    const response = await fetch(HUB_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-crm-chave": chave },
      body: JSON.stringify(body),
    });

    return NextResponse.json({ ok: response.ok }, { status: response.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
