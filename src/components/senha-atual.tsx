"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { senhas, site } from "@/content/site";

const SenhaAtualContext = createContext<number>(0);

/**
 * Senha atual do hero, com timer próprio (independente das fotos do celular): ~3 s por senha,
 * em loop 01 → 06 → 01. Pausa quando o hero (`#top`) sai da tela; com reduced-motion fica na 01.
 * O SSR sai na 01 (YouTube). Lida pelo painel de senha e pela cor do glow/selo do celular.
 */
export function SenhaAtualProvider({ children }: { children: ReactNode }) {
  const [indice, setIndice] = useState(0);
  const [visivel, setVisivel] = useState(false);
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAtivo(true);
    const hero = document.getElementById("top");
    if (!hero) return setVisivel(true);
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!ativo || !visivel) return;
    const t = setTimeout(() => setIndice((n) => (n + 1) % senhas.length), site.hero.painel.segundos * 1000);
    return () => clearTimeout(t);
  }, [indice, ativo, visivel]);

  return <SenhaAtualContext.Provider value={indice}>{children}</SenhaAtualContext.Provider>;
}

/** Índice em `senhas` (0 = 01 YouTube). Fora do provider: 0. */
export function useSenhaAtual() {
  return useContext(SenhaAtualContext);
}
