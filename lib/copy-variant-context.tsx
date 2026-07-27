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

// Posição do CTA na página — permite variar o texto conforme o leitor desce
// (progressão de intenção). Mesma oferta em todos: falar com o sócio (30 min).
export type CtaSlot = "hero" | "audience" | "cases" | "founders" | "faq" | "sticky";

// Label do CTA conforme ângulo + posição.
//  - "diagnostico" (raiz "/"): mantém a oferta de diagnóstico em todos os pontos.
//  - "assessoria"/"trafego" (Google Ads): progressão topo→rodapé (convite aberto →
//    acompanha o argumento → mais direto). Todos abrem a MESMA conversa (#lead-form).
export function ctaLabelFor(copyVariant: CopyVariant, slot: CtaSlot = "hero"): string {
  if (copyVariant === "diagnostico") return "Quero meu diagnóstico gratuito";
  switch (slot) {
    case "audience":
      return "Quero falar sobre o meu caso";
    case "cases":
      return "Falar com quem fez isso";
    case "founders":
      return "Quero aplicar no meu negócio";
    case "faq":
      return "Agendar conversa com o sócio";
    case "sticky":
      return "Falar com especialista";
    case "hero":
    default:
      return "Falar com um especialista";
  }
}
