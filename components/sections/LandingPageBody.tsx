"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { CopyVariantContext, type CopyVariant } from "@/lib/copy-variant-context";
import StickyMobileCTA from "@/components/ui/StickyMobileCTA";
import LeadFormStatic from "@/components/sections/LeadFormStatic";
// Faixa "Vêm de um método." + Método TRINO: import estático para vir no HTML do
// servidor. Antes era dynamic(ssr:false) com placeholder de altura fixa, e a
// troca do placeholder pelo conteúdo deslocava a seção durante o carregamento.
import TransitionStrip from "@/components/sections/TransitionStrip";

// Widget de WhatsApp (FAB + mini-form) — client-only, carrega após a hidratação
const WhatsAppWidget = dynamic(() => import("@/components/ui/WhatsAppWidget"), { ssr: false });

// As seções carregam via dynamic(ssr:false), então a âncora (#secao) na URL pode
// chegar antes do elemento existir no DOM. Este hook tenta rolar até a âncora,
// repetindo por alguns segundos enquanto as seções montam, e re-tenta a cada
// mudança de hash (clique em sitelink sem recarregar a página).
function useHashScroll() {
  useEffect(() => {
    let raf = 0;
    let timer: ReturnType<typeof setInterval> | undefined;

    const scrollToHash = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id) return;
      let attempts = 0;
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        const el = document.getElementById(id);
        attempts++;
        if (el) {
          raf = requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
          clearInterval(timer);
        } else if (attempts > 40) {
          // ~6s de tentativas (40 × 150ms); desiste se a seção nunca montar
          clearInterval(timer);
        }
      }, 150);
    };

    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      window.removeEventListener("hashchange", scrollToHash);
      if (timer) clearInterval(timer);
      cancelAnimationFrame(raf);
    };
  }, []);
}

function SectionPlaceholder({ height }: { height: string }) {
  return <div style={{ minHeight: height }} />;
}

const AudienceFilter = dynamic(() => import("@/components/sections/AudienceFilter"), { ssr: false, loading: () => <SectionPlaceholder height="300px" /> });
const PainStrip      = dynamic(() => import("@/components/sections/PainStrip"),      { ssr: false, loading: () => <SectionPlaceholder height="200px" /> });
// SocialProof renderiza no servidor: o HTML servido já traz os números finais
// ("Números que provam o que entregamos"), os cases e os depoimentos — para quem
// chega sem JS, robôs de busca e prévias de link.
const SocialProof    = dynamic(() => import("@/components/sections/SocialProof"));
const HowItWorks     = dynamic(() => import("@/components/sections/HowItWorks"),     { ssr: false, loading: () => <SectionPlaceholder height="400px" /> });
const AboutFounders  = dynamic(() => import("@/components/sections/AboutFounders"),  { ssr: false, loading: () => <SectionPlaceholder height="400px" /> });
const FAQ            = dynamic(() => import("@/components/sections/FAQ"),            { ssr: false, loading: () => <SectionPlaceholder height="300px" /> });
// LeadForm: o `loading` é a versão estática da seção — assim o HTML servido já
// contém <form> e todas as perguntas (crawlers/auditorias liam a página como
// "formulário externo" porque o dynamic ssr:false não deixava nada no HTML).
const LeadForm       = dynamic(() => import("@/components/sections/LeadForm"),       { ssr: false, loading: () => <LeadFormStatic /> });
const Footer         = dynamic(() => import("@/components/sections/Footer"),         { ssr: false, loading: () => <SectionPlaceholder height="120px" /> });

interface LandingPageBodyProps {
  // Ângulo de copy: "assessoria" (/assessoria) ou "diagnostico" (raiz backup)
  copyVariant?: CopyVariant;
}

export default function LandingPageBody({ copyVariant = "assessoria" }: LandingPageBodyProps) {
  useHashScroll();
  return (
    <CopyVariantContext.Provider value={copyVariant}>
      <StickyMobileCTA />
      <WhatsAppWidget />
      {/* Ordem: dor → qualifica → prova → FORM → transição → método → autoridade → FAQ
          O formulário fica logo após a prova social (pico de convicção: a pessoa
          acabou de ver números, cases e depoimentos). Antes ele vinha só depois da
          autoridade, a ~85% da página (~10 telas de scroll no mobile) e quase
          ninguém chegava lá. Quem não converte segue lendo método/autoridade/FAQ,
          cujos CTAs rolam de volta ao formulário. */}
      <PainStrip />
      <AudienceFilter />
      {/* SocialProof inclui os cases (seção unificada) */}
      <SocialProof />
      <LeadForm />
      <TransitionStrip />
      <HowItWorks />
      <AboutFounders />
      <FAQ />
      <Footer tagline="Assessoria de Marketing e Vendas para empresas que faturam +R$35k/mês." />
    </CopyVariantContext.Provider>
  );
}
