# Lipe Alive — página geral (lipealive.com.br)

## Contexto
- Página do influenciador Lipe (Lipe Alive) na raiz de **https://lipealive.com.br** (`site.url`).
- Conceito: **"Quantas versões de você existem?"** (título de um vídeo do Lipe). A página é um "select de personagem": cada versão toma a tela com a SUA cor chapada, o Lipe recortado na frente e o handle gigante atrás.
- Repositório: **github.com/lipealive/lipealive** (remote `https://lipealive@github.com/lipealive/lipealive.git`).
- Tráfego vem do Instagram (celular, 4G): **mobile-first**, indexável, leve (só `motion` + CSS, sem three.js).
- Projeto irmão de referência: `../lipe-lp-financial`.
- Stack: Next.js 14 (App Router, `src/`, alias `@/*`), Tailwind v3, shadcn inicializado, `motion` (`import ... from "motion/react"`), `lucide-react`.
- Fontes: Bebas Neue (`font-display`), Inter (`font-sans`) e Scritture Grotesk (`font-ensina`, fonte real do site Lipe Ensina, arquivos em `src/app/fonts/`).

## Regras
1. **Conteúdo renderiza VISÍVEL no SSR; animação só melhora a página.** Nunca comece com `opacity: 0` no HTML. Use `Reveal` (esconde só depois da hidratação e só fora da viewport), `Senha` (SSR mostra o valor final) e CSS para marquee/ECG/CAD. Teste com JS desligado.
2. **Nenhum texto, link, handle ou número hardcoded**: textos e links vêm de `src/content/site.ts`. Números (seguidores, inscritos, mentorados, total) vêm de `getStats()` em `src/lib/data/stats.ts` e vídeos de `getVideos()` em `src/lib/data/youtube.ts`, buscados no servidor com ISR (`fetch` + `revalidate`, nada no cliente). Fallbacks: `site.stats` e `src/content/youtube.json` (`npm run sync:youtube`). Formatação em `src/lib/numeros.ts` (`exato`, `compacto` arredondando para baixo, `totalArredondado`).
3. Mobile-first (390px primeiro). Grids que têm filhos com scroll horizontal precisam de `grid-cols-1` (senão a coluna estoura). Sem scroll horizontal em 390px.
4. Imagens via `next/image`. Fotos em `public/fotos/`, recortes WebP sem fundo em `public/fotos/recortes/` (tipo `Recorte`, com width/height), marcas em `public/marcas/{lipe-ensina,alive-finance}/`. Podcast: `spotify-capa.png` (capa do disco e, recortada embaixo, rótulo do vinil). Fotos do Constrói: `lipe-obra-pickup.jpg` (principal) e `lipe-obra-capacete.jpg` (rosto à direita: use object-position ~78% 45%). Foto ausente = placeholder.
5. Cores por tokens em `src/app/globals.css`: dobra define `data-accent="alive|ensina|constroi|treina"` e usa `bg-accent`/`text-accent-foreground`. Cores reais: Alive `#FF5A1F`, Ensina `#0070D6` (site lipeensina), Constrói `#FFC400`, Treina `#E11D2E`, YouTube `#FF0033` (`data-accent="youtube"`, só a dobra do canal, não é versão), Spotify `#1DB954` (`data-accent="spotify"`, dobra do podcast; vermelho de caneta da capa `marcador` #E02424); Alive Finance via `finance`, `finance-ink`.
6. `prefers-reduced-motion` respeitado em tudo (CSS e hooks). CTAs magnéticos só com ponteiro fino (`Magnetic`).
7. Sem tracking e sem deploy nesta etapa.

## Estrutura
- `src/content/site.ts` — conteúdo tipado (fonte única) + `stats` de reserva + `senhas`: ORDEM ÚNICA do hero = ordem das dobras (01 YouTube, 02 Alive, 03 Spotify, 04 Ensina, 05 Constrói, 06 Treina), lida pelo painel de senha (e cor do glow/selo do celular), cartas e barra de progresso; `src/content/youtube.json` — fallback dos vídeos
- `src/lib/data/stats.ts` — números com ISR de 7 dias (tag `stats`): Instagram Graph API (`me/accounts`, só perfis do portfólio; o resto fica na reserva), YouTube Data API v3, API de mentorados do Lipe Ensina (`/wp-json/lpm/v1/seguidores`). Envs em `.env.example`
- `src/lib/data/youtube.ts` — 4 vídeos longos via RSS da playlist `UULF…` (ISR 1 h, tag `youtube`)
- `src/lib/data/instagram-posts.ts` — `getInstagramPosts(username, fallback)`: posts recentes de um perfil do portfólio via Graph API (ISR 3 dias, tag `instagram`; URLs do CDN expiram em ~4 dias pelo `oe`, e o mural cai na foto local no `onError`). Id da conta vem de `meta.ts` (`me/accounts`, compartilhado com os números). `fetch.ts` = GET com log; `tags.ts` = tags do cache
- `src/lib/data/podcast.ts` — `getEpisodios()`: 5 episódios do podcast (ISR 3 dias, tag `podcast`). Ordem: (a) RSS em `site.spotify.rss` (hoje `null`: o show é exclusivo do Spotify, sem feed público nem na iTunes Search); (b) `__NEXT_DATA__` da página `open.spotify.com/embed/show/{id}` = episódio mais recente com ID; (c) episódios fixos em `site.spotify.episodios` (sem ID: play abre o show)
- `src/app/api/revalidate/route.ts` — força atualizar (`x-revalidate-secret` ou `?secret=`, `?tag=stats|youtube|instagram|podcast`)
- `scripts/sync-youtube.mjs` — lê o RSS dos vídeos longos (channel_id em `CHANNEL_ID`) e grava o JSON de fallback
- `scripts/build-icons.mjs` — gera `src/app/{icon.svg,favicon.ico,apple-icon.png}` e `public/icon-{192,512,maskable-512}.png`. Abaixo de 48px usa a versão simples ("L" + barra laranja); a partir de 48px, "L" + 4 barras das versões
- `scripts/build-og.mjs` — gera `public/og.jpg` (1200x630) e `public/og-square.jpg` (1200x1200), < 300 KB cada, estáticas de propósito por causa do WhatsApp. "PEGA A SENHA." + seguidores + domínio e 6 tiras na ordem de `senhas` (a do YouTube usa a thumb do último vídeo, pelo RSS). Na og.jpg o texto e as 3 primeiras tiras ficam no quadrado central 630x630. Enquadramento das fotos em `STRIPS`; o texto de seguidores ("+2,1 milhões") é fixo no script: atualize junto com o total. Rode de novo quando sair vídeo novo que deva aparecer
- `scripts/lib/brand.mjs` — cores, desenho do ícone e texto Bebas Neue como path (fonte em `scripts/fonts/`, licença OFL)
- `src/app/manifest.ts` — `/manifest.webmanifest`; `site.og` e `site.themeColor` em `site.ts`
- `src/app/` — layout (SEO, fontes, lang pt-BR), page, globals.css
- `src/components/sections/` — hero (painel de senha 01–06 com timer próprio abrindo em YouTube; celular só com fotos do Lipe em loop, independente do painel, marina = LCP; 6 cartas em grade 3x2 com o YouTube destacado; carta do Constrói com `encaixe`: foto inteira na altura da carta, à direita e subida 15% para o rosto acabar antes de ~58%, fundo desfocado no desktop, amarelo sólido só nos 20% de baixo, halo amarelo no título e fita rente à quina superior direita), youtube (canal, entre o hero e o Alive), alive (só Instagram: texto central entre duas colunas de posts reais em loop; no mobile, duas faixas horizontais), spotify (podcast, entre o Alive e o Ensina, compacta: capa de disco + vinil CSS girando à esquerda; título em Bebas, nota, botões e card com episódios e o embed à direita), ensina, constroi, treina, produtos, publicidade
- `src/components/` — stories-progress (barra fixa: lê `senhas`), phone-stories (fotos do Lipe em loop; avatar fixo @lipe.alive; glow e selo na cor da senha do painel), painel-senha + senha-atual (provider com o timer do painel: ~3 s por senha, pausa com o hero fora da tela), spotify-player (contexto do player; `CapaVinil` — reaproveitado na carta do hero, onde gira só no ritmo base — com disco que sai da capa ao entrar na tela e acelera tocando; embed dentro do card só no clique; tracklist), youtube-player (lite embed nocookie, iframe só no clique), esteira-posts (loop CSS de 3 cópias + aceleração pelo scroll com motion; pausa no hover e fora da tela), polaroid (foto impressa de um post), mural-imagem (troca para foto local no onError), reveal, senha (contador), marquee, magnetic, noise, phone-stories, roadmap-trail, hyrox-timer, recorte, foto, cta-link, icons, footer
- `src/lib/` — `utils.ts` (cn), `assets.ts` (checagem de arquivo em /public)

## Comandos
`npm run dev` · `npm run build` · `npm run lint` · `npm run sync:youtube` · `npm run build:icons` · `npm run build:og`
