"use client";

import { createContext, useContext } from "react";

// Ângulo de copy da página general. O LAYOUT é o mesmo (variant="general");
// muda só a comunicação:
//  - "assessoria"  → /assessoria-marketing-vendas (serviço/Método TRINO, CTA "Falar com um especialista")
//  - "diagnostico" → raiz "/" (backup para Meta Ads, gancho do diagnóstico gratuito)
//  - "trafego"     → /gestao-de-trafego-pago (Grupo 2 do Google Ads: confirma o termo
//                    buscado primeiro — gestão de tráfego — e eleva para tráfego que vira cliente)
export type CopyVariant = "assessoria" | "diagnostico" | "trafego";

export const CopyVariantContext = createContext<CopyVariant>("assessoria");

export function useCopyVariant(): CopyVariant {
  return useContext(CopyVariantContext);
}

// Posição do CTA na página. O texto é único (ver ctaLabelFor); este identificador
// vai no evento cta_click como `cta_position`, permitindo medir qual ponto converte.
export type CtaSlot = "hero" | "audience" | "cases" | "founders" | "faq" | "sticky";

// Label do CTA. CTA primário ÚNICO: o mesmo texto em todos os pontos da página —
// a repetição reforça a memória da oferta e reduz carga cognitiva (recomendação da
// auditoria de campanha). O `slot` deixou de variar o texto, mas segue identificando
// a posição no evento `cta_click` (parâmetro cta_position), preservando a análise
// de qual ponto da página converte melhor.
export function ctaLabelFor(copyVariant: CopyVariant): string {
  if (copyVariant === "diagnostico") return "Quero meu diagnóstico gratuito";
  return "Falar com um especialista";
}
