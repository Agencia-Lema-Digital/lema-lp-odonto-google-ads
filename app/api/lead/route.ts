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
    // página de origem (com as UTMs) para o primeiro toque do negócio
    const item = Array.isArray(body) ? body[0] : body;
    const referer = req.headers.get("referer");
    if (item && typeof item === "object" && !item.pagina && referer) item.pagina = referer;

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
