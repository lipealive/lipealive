"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { HardHat, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { senhas, site } from "@/content/site";
import { useVersaoAtual } from "@/components/versao-atual";
import { CapaVinil } from "@/components/spotify-player";
import type { Video } from "@/lib/data/youtube";

type Story = { slug: string; tipo?: "youtube" | "spotify"; src: string | null; alt: string; posicao?: string; fita?: string; overlay?: string; duracao?: number };
/** Dados do story do YouTube (vídeo mais recente + inscritos já formatados no servidor). */
export type StoryYoutube = { video?: Video; inscritos: string };

const DURATION = 3; // segundos por story (padrão)
const senhaPorSlug = Object.fromEntries(senhas.map((s) => [s.slug, s]));

/**
 * Moldura de celular tocando "stories" na ordem das senhas: YouTube (vídeo mais recente), Alive, Spotify
 * (capa + vinil), Ensina, Constrói, Treina e "Pega a senha.". Avança sozinho (Ken Burns leve nas fotos),
 * toque na direita avança, na esquerda volta, segurar/hover pausa. Avatar, handle e glow mudam com a senha.
 * SSR mostra o 1º story (o do YouTube, que é o LCP: priority na thumb). A senha atual vai para o
 * `VersaoAtualProvider` (painel de senha); `children` fica sobre a moldura (selo).
 */
export function PhoneStories({ stories, label, youtube, className, children }: { stories: readonly Story[]; label: string; youtube: StoryYoutube; className?: string; children?: ReactNode }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [semMaxres, setSemMaxres] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);

  // autoplay + preload das próximas imagens em segundo plano depois do load
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPlaying(true);
    const preload = () => stories.slice(1).forEach((s) => { if (s.src) { const img = new window.Image(); img.src = s.src; } });
    if (document.readyState === "complete") preload();
    else window.addEventListener("load", preload, { once: true });
  }, [stories]);

  useEffect(() => {
    if (!playing || paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % stories.length), (stories[i].duracao ?? DURATION) * 1000);
    return () => clearTimeout(t);
  }, [i, playing, paused, stories]);

  const atual = stories[i];
  const versao = senhaPorSlug[atual.slug];
  const dur = atual.duracao ?? DURATION;
  const { video } = youtube;
  const setVersaoAtual = useVersaoAtual()?.setSlug;

  useEffect(() => {
    setVersaoAtual?.(atual.slug);
  }, [atual.slug, setVersaoAtual]);

  function onPointerDown() {
    hold.current = setTimeout(() => setPaused(true), 180);
  }
  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (hold.current) clearTimeout(hold.current);
    if (paused) {
      setPaused(false);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const direita = e.clientX - r.left > r.width / 2;
    setI((n) => (direita ? (n + 1) % stories.length : (n - 1 + stories.length) % stories.length));
  }

  return (
    <div className={cn("relative isolate", className)} data-accent={versao.accent}>
      {/* glow na cor do story */}
      <span aria-hidden className="pointer-events-none absolute inset-[-12%] -z-10 rounded-full bg-accent/40 blur-[70px] transition-colors duration-700" />

      <div
        role="group"
        aria-roledescription="stories"
        aria-label={`${label}: ${i + 1} de ${stories.length}, ${versao.nome}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={() => { if (hold.current) clearTimeout(hold.current); setPaused(false); }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={cn(
          "relative mx-auto aspect-[9/19] h-full max-h-[70vh] cursor-pointer select-none overflow-hidden rounded-[2.6rem] border-[7px] border-ink bg-ink shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] md:max-h-none",
          paused && "story-paused",
        )}
        style={{ touchAction: "pan-y" }}
      >
        {stories.map((s, n) => (
          <div key={n} className={cn("absolute inset-0 transition-opacity duration-500", n === i ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={n !== i}>
            {s.tipo === "youtube" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink px-3">
                {video && (
                  <>
                    {/* fundo: a mesma thumb pequena, desfocada e escurecida */}
                    <Image src={video.thumb} alt="" fill sizes="64px" className="scale-125 object-cover blur-xl brightness-[0.55]" />
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerDown={(e) => e.stopPropagation()}
                      onPointerUp={(e) => e.stopPropagation()}
                      aria-label={`${site.ui.verVideo}: ${video.title}`}
                      tabIndex={n === i ? undefined : -1}
                      className="group relative block aspect-video w-full overflow-hidden rounded-lg shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Image
                        src={semMaxres ? video.thumb : `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`}
                        onError={semMaxres ? undefined : () => setSemMaxres(true)}
                        alt={s.alt}
                        fill
                        sizes="(min-width: 768px) 400px, 75vw"
                        priority={n === 0}
                        className="object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-11 w-16 items-center justify-center rounded-xl bg-youtube text-white shadow-lg transition-transform group-hover:scale-110">
                          <Play className="size-6 fill-current" aria-hidden />
                        </span>
                      </span>
                    </a>
                    <p className="relative mt-4 line-clamp-3 text-center text-base font-bold leading-snug text-white md:text-lg">{video.title}</p>
                    <p className="relative mt-2 text-center text-xs font-semibold text-white/70">
                      {site.youtube.handle} · {youtube.inscritos}
                    </p>
                  </>
                )}
              </div>
            ) : s.tipo === "spotify" ? (
              <div data-accent="spotify" className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-accent px-4 text-ink">
                <CapaVinil className="[--capa:140px] [--saida:0.3] md:[--capa:210px]" sizes="210px" />
                <p className="text-center font-display text-2xl uppercase leading-[0.95] md:text-3xl">
                  {site.spotify.nome}
                  <span className="mt-1 block text-sm tracking-[0.2em] opacity-70">{site.hero.storySpotify}</span>
                </p>
              </div>
            ) : s.src ? (
              <Image
                key={`${n}-${n === i ? i : "off"}`}
                src={s.src}
                alt={s.alt}
                fill
                sizes="(min-width: 768px) 420px, 80vw"
                priority={n === 0}
                loading={n === 0 ? undefined : "lazy"}
                className="story-img object-top-cover"
                style={{ objectPosition: s.posicao, ...(n === i && playing ? { animation: `ken-burns ${(s.duracao ?? DURATION) + 0.6}s ease-out forwards` } : {}) }}
              />
            ) : (
              <div data-accent="constroi" className="blueprint absolute inset-0 flex items-center justify-center">
                <HardHat className="size-12 text-ink/70" aria-hidden />
                <span className="fita-obra absolute left-1/2 top-[45%] w-[170%] -translate-x-1/2 -rotate-12 py-2 text-center font-display text-3xl uppercase tracking-[0.3em] text-constroi">
                  <span className="bg-ink px-4 py-1">{s.fita}</span>
                </span>
              </div>
            )}
            {s.overlay && (
              <span className="absolute inset-x-0 bottom-[14%] px-4 text-center font-display text-[3rem] uppercase leading-[0.9] text-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.7)] md:text-[3.75rem]">
                {s.overlay}
              </span>
            )}
          </div>
        ))}
        {/* gradiente de leitura no topo */}
        <span aria-hidden className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />

        {/* barras de progresso */}
        <span className="absolute inset-x-3 top-3 flex gap-1">
          {stories.map((s, n) => (
            <span key={n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/40">
              <span
                key={`${n}-${i}`}
                className={cn("block h-full origin-left bg-white", n < i && "scale-x-100", n > i && "scale-x-0")}
                style={n === i && playing ? ({ animation: `story-fill ${dur}s linear forwards` } as CSSProperties) : n === i ? { transform: "scaleX(0.35)" } : undefined}
              />
            </span>
          ))}
        </span>

        {/* avatar + handle: clicar rola até a dobra da versão */}
        <a
          href={`#${versao.slug}`}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          className="absolute left-3 top-6 flex items-center gap-2 text-xs font-semibold text-white drop-shadow transition-colors hover:underline"
        >
          <span className="relative size-7 overflow-hidden rounded-full border-2 border-accent bg-accent transition-colors duration-500">
            <Image src="/fotos/lipe-close.jpg" alt="" fill sizes="28px" className="object-top-cover" />
          </span>
          {versao.handle}
        </a>
        <span aria-hidden className="absolute left-1/2 top-1 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
      </div>
      {children}
    </div>
  );
}
