import Image from "next/image";
import { ArrowDown, HardHat, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { senhas, site } from "@/content/site";
import { Senha } from "@/components/senha";
import { PhoneStories } from "@/components/phone-stories";
import { PainelSenha } from "@/components/painel-senha";
import { Selo } from "@/components/selo";
import { SenhaAtualProvider } from "@/components/senha-atual";
import { CapaVinil } from "@/components/spotify-player";
import { seguidoresDe, type Stats } from "@/lib/data/stats";
import type { Video } from "@/lib/data/youtube";
import { compacto, valorDaProva } from "@/lib/numeros";

const versaoPorSlug: Record<string, (typeof site.versoes)[number] | undefined> = Object.fromEntries(site.versoes.map((v) => [v.slug, v]));

/**
 * Hero: "PEGA A SENHA." + painel de senha com timer próprio (01 YouTube … 06 Treina, ordem de `senhas`)
 * + celular com fotos do Lipe em loop (independente; glow e selo na cor da senha do painel)
 * + "QUANTAS VERSÕES DE VOCÊ EXISTEM?" com as 6 cartas: grade 3x2 no desktop, carrossel com snap no mobile.
 * Tudo visível no SSR; o contador rola ao carregar.
 */
export function Hero({ stats, videos }: { stats: Stats; videos: readonly Video[] }) {
  const { hero, ensina } = site;
  const ultimo = videos[0];
  const inscritos = `${compacto(stats.ytInscritos)} ${site.ui.inscritos}`;

  return (
    <SenhaAtualProvider>
      <section id="top" data-accent="alive" className="relative overflow-x-clip bg-ink text-white">
        <div className="relative mx-auto w-full max-w-page px-4 pb-10 pt-20 sm:px-6 md:pt-28">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.15fr_0.85fr] md:items-stretch md:gap-12">
            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent text-balance sm:text-sm sm:tracking-[0.25em]">{hero.eyebrow}</p>
              <h1 className="mt-3 font-display text-[clamp(5.5rem,42vw,10rem)] uppercase leading-[0.82] tracking-tight text-balance md:text-[clamp(8rem,20vw,18rem)]">
                {hero.title}
                <span className="text-accent">{hero.titlePonto}</span>
              </h1>
              <PainelSenha className="mt-6" />
              <p className="mt-5 max-w-md text-lg text-white/80 sm:text-xl">{hero.subtitle}</p>
              <p className="mt-6 flex flex-col gap-1">
                <Senha value={`+${valorDaProva(hero.prova, stats)}`} onMount className="font-display text-[clamp(2.75rem,9vw,5.5rem)] text-accent" />
                <span className="max-w-xs text-sm text-white/70 sm:text-base">{hero.prova.label}</span>
              </p>
            </div>

            {/* celular: no desktop acompanha a altura da headline; no mobile abaixo, até 70vh */}
            <div className="relative flex h-[70vh] items-center justify-center md:h-auto md:min-h-0">
              <PhoneStories stories={hero.stories} label={hero.storiesLabel} className="h-full">
                <Selo texto={hero.selo} className="absolute -bottom-3 -left-4 z-10 w-[72px] md:-bottom-5 md:-left-10 md:w-28" />
              </PhoneStories>
            </div>
          </div>

          {/* cartas: as 6 senhas na ordem única; YouTube primeiro e destacado */}
          <h2 id="versoes-titulo" className="mb-5 mt-14 font-display text-[clamp(2.75rem,11vw,6rem)] uppercase leading-[0.88] tracking-tight text-balance">
            {hero.cartasLabel}
          </h2>
          <ul
            aria-labelledby="versoes-titulo"
            className="relative z-10 -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:auto-rows-[300px] md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:auto-rows-[340px]"
          >
            {senhas.map((sh) => {
              const carta = site.cartas[sh.slug];
              const v = versaoPorSlug[sh.slug];
              const destaque = carta.tipo === "youtube";
              const detalhe =
                carta.tipo === "youtube" ? inscritos : carta.tipo === "spotify" ? site.spotify.nome : v ? `${v.handle} · ${compacto(seguidoresDe(stats, v.slug))} ${site.ui.seguidores}` : "";
              return (
                <li key={sh.slug} data-accent={sh.accent} className="group relative aspect-[3/4] w-[72vw] shrink-0 snap-center md:aspect-auto md:h-full md:w-auto">
                  <a
                    href={`#${sh.slug}`}
                    className={cn(
                      "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-lg bg-accent text-accent-foreground ring-offset-ink transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 md:group-hover:-translate-y-1",
                      destaque && "ring-2 ring-youtube shadow-[0_0_50px_-6px_rgba(255,0,51,0.6)]",
                    )}
                  >
                    {carta.tipo === "youtube" && ultimo && (
                      <>
                        {/* hqdefault é 4:3 com faixas pretas embutidas (12,5% em cima e embaixo): a escala esconde as faixas */}
                        <Image src={ultimo.thumb} alt="" fill sizes="(min-width: 768px) 30vw, 72vw" className="scale-[1.34] object-cover transition-transform duration-500 group-hover:scale-[1.38]" />
                        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
                        <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-14 w-20 items-center justify-center rounded-2xl bg-youtube text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                            <Play className="size-7 fill-current" />
                          </span>
                        </span>
                      </>
                    )}

                    {carta.tipo === "spotify" && (
                      <span aria-hidden className="absolute inset-x-0 bottom-24 top-12 flex items-center justify-center">
                        <CapaVinil className="[--capa:150px] [--saida:0.32] lg:[--capa:170px]" sizes="170px" />
                      </span>
                    )}

                    {carta.tipo === "foto" && carta.foto && !carta.encaixe && (
                      <>
                        <Image src={carta.foto} alt="" fill sizes="(min-width: 768px) 30vw, 72vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ objectPosition: carta.posicao }} />
                        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-accent to-transparent" />
                      </>
                    )}
                    {carta.tipo === "foto" && carta.foto && carta.encaixe && (
                      <>
                        {/* Constrói: em cover a foto (retrato) enche a largura e o rosto fica grande demais. A foto entra
                            inteira na altura da carta, à direita e subida 15%: capacete + rosto acabam antes de ~58%.
                            No desktop a sobra à esquerda é a mesma foto desfocada (só os prédios da esquerda), emendada por máscara. */}
                        <Image src={carta.foto} alt="" fill sizes="(min-width: 768px) 30vw, 72vw" className="hidden origin-left scale-[2.2] object-cover blur-[3px] brightness-90 md:block" style={{ objectPosition: "0% 50%" }} />
                        <span className="absolute inset-x-0 -top-[15%] h-full transition-transform duration-500 group-hover:scale-[1.03] md:left-auto md:aspect-[1238/1712] md:[mask-image:linear-gradient(to_right,transparent,#000_30%)]">
                          <Image src={carta.foto} alt="" fill sizes="(min-width: 768px) 30vw, 72vw" className="object-cover" style={{ objectPosition: "100% 0%" }} />
                        </span>
                        {/* amarelo sólido só nos 20% de baixo (atrás do título), some entre 20% e 40%: nada de véu no rosto */}
                        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-accent from-50% to-transparent" />
                      </>
                    )}
                    {carta.tipo === "ensina" && (
                      <span aria-hidden className="absolute inset-x-0 bottom-24 top-12 flex flex-col items-center justify-center gap-2 px-5 font-ensina">
                        <Image src={ensina.assinatura.src} alt="" width={ensina.assinatura.width} height={ensina.assinatura.height} unoptimized className="h-12 w-auto" />
                        <span className="font-display text-[4rem] uppercase leading-none lg:text-[4.5rem]">{v && compacto(seguidoresDe(stats, v.slug))}</span>
                        <span className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">{site.ui.seguidores}</span>
                        <span className="mt-1 flex gap-2">
                          {ensina.marcos.map((m) => (
                            <Image key={m.n} src={m.icone} alt="" width={40} height={40} unoptimized className="size-8 rounded-full bg-white" />
                          ))}
                        </span>
                      </span>
                    )}

                    {carta.tipo === "obra" && (
                      <span aria-hidden className="blueprint absolute inset-0">
                        <svg className="absolute inset-0 h-full w-full text-ink/50" viewBox="0 0 60 80" fill="none" stroke="currentColor" strokeWidth="0.5">
                          <path className="cad-line" pathLength={1} d="M8 16 H52 V70 H8 Z M8 44 H52 M30 16 V70" />
                          <path className="cad-line" pathLength={1} style={{ ["--draw-delay" as string]: "0.6s" }} d="M8 11 H52 M8 9 V13 M52 9 V13 M56 16 V70 M54 16 H58 M54 70 H58" />
                          <path className="cad-line" pathLength={1} style={{ ["--draw-delay" as string]: "1s" }} d="M18 44 A12 12 0 0 1 30 32" />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center">
                          <HardHat className="size-10 text-ink/70" />
                        </span>
                        <span className="fita-obra absolute left-1/2 top-[40%] w-[170%] -translate-x-1/2 -rotate-12 py-1.5 text-center font-display text-2xl uppercase tracking-[0.3em] text-constroi">
                          <span className="bg-ink px-3 py-0.5">{carta.fita}</span>
                        </span>
                      </span>
                    )}

                    {carta.tipo === "foto" && carta.fita && (
                      // fita de isolamento a 45° rente à quina superior direita (centro a 36px da quina): fora do rosto e do título
                      <span aria-hidden className="fita-obra absolute right-[calc(36px-28%)] top-[calc(36px-0.85rem)] w-[56%] rotate-45 py-0.5 text-center font-display text-base uppercase tracking-[0.25em] text-constroi shadow-[0_6px_14px_-6px_rgba(0,0,0,0.6)]">
                        <span className="bg-ink px-3 py-0.5">{carta.fita}</span>
                      </span>
                    )}

                    <span className="relative z-10 flex items-start justify-between p-4">
                      <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white", destaque ? "flex items-center gap-1.5 bg-youtube" : "bg-ink/80")}>
                        {destaque && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-white" />}
                        {carta.tag}
                      </span>
                      <ArrowDown className="size-5 opacity-70 transition-transform group-hover:translate-y-1" aria-hidden />
                    </span>
                    <span className="relative z-10 p-4">
                      <span
                        className={cn(
                          "block font-display text-4xl uppercase leading-[0.9] lg:text-5xl",
                          // título preto sobre foto: halo amarelo sutil (sombra escura some em letra preta) em vez de subir o degradê
                          carta.encaixe && "[text-shadow:0_0_14px_rgb(var(--accent)/0.9),0_0_3px_rgb(var(--accent)/0.7)]",
                        )}
                      >
                        {sh.nome}
                      </span>
                      <span
                        className={cn(
                          "mt-2 block text-sm font-semibold",
                          // o destaque do YouTube mostra os inscritos sempre; nas outras, aparece no hover (desktop)
                          !destaque && "transition-[opacity,transform] duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100",
                        )}
                      >
                        {detalhe}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </SenhaAtualProvider>
  );
}
