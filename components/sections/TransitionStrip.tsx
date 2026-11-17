"use client";

import FadeInSection from "@/components/ui/FadeInSection";
import { useCopyVariant } from "@/lib/copy-variant-context";

// Método TRINO em versão compacta. Na variante "diagnóstico" (raiz) a seção
// "como funciona" mostra o passo a passo do diagnóstico no lugar dos pilares,
// então o método aparece aqui, logo abaixo de "Vêm de um método.". As outras
// variantes já mostram os pilares completos na seção seguinte (HowItWorks).
const TRINO_PILLARS = [
  {
    number: "01",
    title: "Demanda Qualificada",
    description: "Anúncios e conteúdo que trazem quem já procura o que você vende.",
  },
  {
    number: "02",
    title: "Estrutura Comercial",
    description: "Atendimento rápido, roteiro de vendas, CRM e follow-up para o contato virar venda.",
  },
  {
    number: "03",
    title: "Expansão Inteligente",
    description: "Os números de cada conversa mostram onde ajustar para vender mais, todo mês.",
  },
];

function TrinoPillars() {
  return (
    <div className="mt-8 lg:mt-10">
      <p className="font-sub text-brand-primary text-sm sm:text-base tracking-wide mb-4 inline-flex items-center gap-2">
        <span
          className="inline-block w-6 h-px"
          style={{ background: "linear-gradient(90deg, #6A48F4, #4C2FC4)" }}
          aria-hidden="true"
        />
        Método TRINO
        <span
          className="inline-block w-6 h-px"
          style={{ background: "linear-gradient(90deg, #4C2FC4, #6A48F4)" }}
          aria-hidden="true"
        />
      </p>
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4 text-left">
        {TRINO_PILLARS.map((p) => (
          <li
            key={p.number}
            className="flex md:flex-col gap-3 md:gap-2 items-start p-4 lg:p-5 bg-white/80 rounded-2xl border border-[rgba(106,72,244,0.15)]"
          >
            <span
              className="font-headline font-bold text-lg leading-none flex-shrink-0 pt-0.5"
              style={{
                background: "linear-gradient(135deg, #6A48F4 0%, #4C2FC4 50%, #143E66 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
              }}
            >
              {p.number}
            </span>
            <div>
              <h3 className="font-headline font-bold text-brand-dark text-base lg:text-lg leading-snug mb-1">
                {p.title}
              </h3>
              <p className="font-body text-gray-600 text-sm leading-snug">{p.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Faixa de transição (variante general) entre a prova (cases) e o método (TRINO).
// Pega os resultados recém-vistos e os converte em curiosidade pelo sistema:
// "não vêm de sorte, vêm de método". Fundo claro (contrasta com o TRINO escuro
// a seguir) + blobs animados densos e suaves. Círculo com seta reforça o fluxo
// para baixo. Ponte enxuta, sem virar seção cheia.
export default function TransitionStrip() {
  const showTrino = useCopyVariant() === "diagnostico";
  return (
    <section
      className="relative py-12 lg:py-16 overflow-hidden"
      style={{ background: "linear-gradient(135deg, #F3F0FF 0%, #FFFFFF 50%, #EDE9FE 100%)" }}
      aria-label="Da prova ao método"
    >
      {/* Linha de acento no topo */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, #6A48F4, #4C2FC4, #143E66, transparent)" }}
      />

      {/* Blobs animados — em tons claros, mais presentes mas sem ofuscar o texto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span
          className="mesh-blob"
          style={{
            top: "-40%", left: "0%", width: "50%", paddingBottom: "50%",
            background: "radial-gradient(circle, rgba(106,72,244,0.32) 0%, transparent 62%)",
            animation: "mesh-float-a 7s ease-in-out infinite",
          }}
        />
        <span
          className="mesh-blob"
          style={{
            top: "-10%", right: "-5%", width: "55%", paddingBottom: "55%",
            background: "radial-gradient(circle, rgba(167,139,250,0.35) 0%, transparent 62%)",
            animation: "mesh-float-b 8.5s ease-in-out infinite",
          }}
        />
        <span
          className="mesh-blob"
          style={{
            bottom: "-50%", left: "30%", width: "48%", paddingBottom: "48%",
            background: "radial-gradient(circle, rgba(76,47,196,0.28) 0%, transparent 62%)",
            animation: "mesh-float-c 6.5s ease-in-out infinite",
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <FadeInSection>
          <h2 className="px-2">
            {/* Antecedente discreto — prepara o ponto */}
            <span
              className="block font-headline text-gray-500 text-sm sm:text-lg lg:text-xl mb-1.5"
              style={{ fontWeight: 400 }}
            >
              Esses resultados não vêm de sorte.
            </span>
            {/* Clímax — destaque protagonista */}
            <span
              className="block font-headline text-[2rem] sm:text-3xl lg:text-[2.8rem] leading-tight sm:whitespace-nowrap"
              style={{
                fontWeight: 600,
                background: "linear-gradient(135deg, #6A48F4 0%, #4C2FC4 50%, #143E66 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
              }}
            >
              Vêm de um método.
            </span>
          </h2>

          {/* Variante diagnóstico: o método (TRINO) entra aqui no lugar da seta */}
          {showTrino ? (
            <TrinoPillars />
          ) : (
            <>
            {/* Círculo com seta para baixo — reforça o fluxo para o método */}
            <div className="mt-6 flex justify-center">
              <span
                className="flex items-center justify-center w-12 h-12 rounded-full animate-bounce-soft"
                style={{
                  background: "linear-gradient(135deg, #6A48F4 0%, #4C2FC4 100%)",
                  boxShadow: "0 8px 24px rgba(106,72,244,0.35)",
                }}
                aria-hidden="true"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M19 12l-7 7-7-7" />
                </svg>
              </span>
            </div>
            </>
          )}
        </FadeInSection>
      </div>
    </section>
  );
}
