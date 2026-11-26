/**
 * Fonte única de conteúdo da página.
 * Nenhum texto, link, handle ou número pode aparecer hardcoded nos componentes.
 */

import type { StatKey } from "@/lib/data/stats";

export type Accent = "alive" | "ensina" | "constroi" | "treina";

export type Foto = {
  /** Caminho em /public. `null` = ainda não temos a foto (mostra placeholder). */
  src: string | null;
  alt: string;
};

/** Recorte sem fundo (WebP) com dimensões reais, para next/image sem layout shift. */
export type Recorte = { src: string; alt: string; width: number; height: number };

export type Cta = {
  label: string;
  description?: string;
  href: string;
  primary?: boolean;
};

export type Post = {
  url: string;
  capa: string;
  tipo: "reel" | "post";
};

/**
 * Número exibido com o contador "pega a senha". `value` é texto fixo (ex.: "120.000.000");
 * `stat` puxa o número de src/lib/data/stats.ts (com fallback em `site.stats`).
 */
export type Prova = { label: string } & ({ value: string } | { stat: StatKey });

export type Versao = {
  slug: string;
  nome: string;
  handle: string;
  url: string;
  /** Rótulo curto (barra de progresso e cartas). */
  atalho: string;
  headline: string;
  descricao: string;
  accent: Accent;
  destaques?: readonly string[];
  provas?: readonly Prova[];
  fotos: { principal: Foto; secundaria?: Foto };
  recorte?: Recorte;
  ctas: readonly Cta[];
  posts: readonly Post[];
};

function posts(slug: string, urls: readonly [string, string, string, string]): Post[] {
  return urls.map((url, i) => ({ url, capa: `/posts/${slug}/0${i + 1}.jpg`, tipo: "reel" as const }));
}

export const recortes = {
  apontando: { src: "/fotos/recortes/lipe-apontando-recorte.webp", alt: "Lipe apontando para você", width: 840, height: 1239 },
  banco: { src: "/fotos/recortes/lipe-banco-recorte.webp", alt: "Lipe sentado em um banco", width: 991, height: 1483 },
  close: { src: "/fotos/recortes/lipe-close-recorte.webp", alt: "Lipe em close", width: 1060, height: 1562 },
  terno: { src: "/fotos/recortes/lipe-terno-recorte.webp", alt: "Lipe de terno", width: 909, height: 1515 },
  treino: { src: "/fotos/recortes/lipe-treino-recorte.webp", alt: "Lipe de boné e camisa de treino", width: 607, height: 1485 },
} as const satisfies Record<string, Recorte>;

export const site = {
  name: "Lipe Alive",
  shortName: "Lipe",
  url: "https://lipealive.com.br",
  locale: "pt-BR",
  title: "Lipe Alive — Quantas versões de você existem?",
  description:
    "Lipe Alive: vlogs no YouTube (@LipeAlive), vida e rotina no @lipe.alive, o podcast O irmão mais velho que você não teve no Spotify, carisma e conteúdo no @llipe.ensina, obra no @lipe.constroi e treino no @llipe.treina. Mais de 2 milhões de seguidores. Stay Alive.",
  /** Imagens de compartilhamento estáticas (geradas por `npm run build:og`): 1200x630 e quadrada 1200x1200. */
  og: {
    src: "/og.jpg",
    width: 1200,
    height: 630,
    alt: "Pega a senha. Lipe no YouTube, Lipe Alive, podcast no Spotify, Lipe Ensina, Lipe Constrói e Lipe Treina. +2,1 milhões de seguidores. lipealive.com.br",
    quadrada: { src: "/og-square.jpg", width: 1200, height: 1200 },
  },
  /** Cor do navegador/PWA (meta theme-color e manifest). */
  themeColor: "#0b0b0b",

  /** Faixas marquee entre as dobras. */
  marquee: {
    itens: ["Stay Alive", "Pega a senha", "@lipe.alive", "Quantas versões de você existem?", "@llipe.ensina", "O irmão mais velho que você não teve", "@lipe.constroi", "@llipe.treina"],
  },

  hero: {
    eyebrow: "O irmão mais velho que você não teve",
    /** Jargão do Lipe. `titlePonto` sai na cor da versão. */
    title: "Pega a senha",
    titlePonto: ".",
    subtitle: "Engenheiro civil, criador de conteúdo e atleta. Seis senhas, um lema só: Stay Alive.",
    /** Painel de atendimento sincronizado com o story: número = posição em `senhas` (01 YouTube … 06 Treina). */
    painel: { label: "Senha", irPara: "Ir para a dobra" },
    /** Selo giratório na quina do celular (texto em volta, repete sem emenda). */
    selo: "Stay Alive • Pega a senha • ",
    storiesLabel: "Stories do Lipe",
    /**
     * Sequência na ordem de `senhas`. `slug` liga avatar/handle/cor à dobra. `tipo: "youtube"` = vídeo mais
     * recente (dados de src/lib/data/youtube.ts); `tipo: "spotify"` = capa + vinil; `src: null` = tela de obra.
     * `duracao` em segundos (padrão 3).
     */
    stories: [
      { slug: "youtube", tipo: "youtube", src: null, alt: "Vídeo mais recente do Lipe no YouTube", duracao: 5 },
      { slug: "lipe-alive", src: "/fotos/lipe-marina.jpg", alt: "Lipe na marina" },
      { slug: "lipe-alive", src: "/fotos/lipe-carro.jpg", alt: "Lipe no carro" },
      { slug: "spotify", tipo: "spotify", src: null, alt: "Capa do podcast O irmão mais velho que você não teve" },
      { slug: "lipe-ensina", src: "/fotos/lipe-close.jpg", alt: "Lipe em close" },
      { slug: "lipe-ensina", src: "/fotos/lipe-banco.jpg", alt: "Lipe sentado em um banco" },
      { slug: "lipe-constroi", src: "/fotos/lipe-obra-pickup.jpg", alt: "Lipe na frente da pickup, com prédio em obra atrás", posicao: "45% 70%" },
      { slug: "lipe-treina", src: "/fotos/lipe-treino.jpg", alt: "Lipe treinando" },
      { slug: "lipe-treina", src: "/fotos/lipe-banco-treino.jpg", alt: "Lipe no banco da academia" },
      { slug: "lipe-alive", src: "/fotos/lipe-apontando.jpg", alt: "Lipe apontando", overlay: "Pega a senha." },
    ] as readonly { slug: string; tipo?: "youtube" | "spotify"; src: string | null; alt: string; posicao?: string; fita?: string; overlay?: string; duracao?: number }[],
    /** Story do Spotify: legenda embaixo da capa. */
    storySpotify: "Podcast",
    /** Total arredondado para baixo na centena de mil. */
    prova: { stat: "total", label: "seguidores somando os 4 Instagrams e o YouTube" } as Prova,
    /** Título de um vídeo do Lipe no YouTube; vira o título da seção das cartas. */
    cartasLabel: "Quantas versões de você existem?",
    recorte: recortes.apontando,
  },

  /**
   * Números de reserva: valem quando a fonte de src/lib/data/stats.ts falha ou está sem credencial.
   * Atualize aqui de vez em quando para o fallback não envelhecer (últimos reais: 23/10/2026).
   * `total` é sempre a soma.
   */
  stats: {
    aliveSeguidores: 1_706_491,
    ensinaSeguidores: 251_107,
    constroiSeguidores: 39_600,
    treinaSeguidores: 44_300,
    ytInscritos: 49_100,
    ytVideos: 280,
    mentoradosSeguidores: 744_688,
  },

  versoes: [
    {
      slug: "lipe-alive",
      nome: "Lipe Alive",
      handle: "@lipe.alive",
      url: "https://instagram.com/lipe.alive",
      atalho: "Alive",
      headline: "Vida, rotina e vlog.",
      descricao: "O perfil principal. Diário de obra, treino, rango e a vida como ela é, sem roteiro. É aqui que tudo começa.",
      accent: "alive",
      destaques: ["Diário de obra", "Treino", "Redbull", "Rango", "Eng."],
      provas: [{ stat: "aliveSeguidores", label: "seguidores no Instagram" }],
      fotos: {
        principal: { src: "/fotos/lipe-marina.jpg", alt: "Lipe na marina" },
        secundaria: { src: "/fotos/lipe-carro.jpg", alt: "Lipe no carro" },
      },
      ctas: [],
      posts: posts("lipe-alive", ["https://instagram.com/lipe.alive", "https://instagram.com/lipe.alive", "https://instagram.com/lipe.alive", "https://instagram.com/lipe.alive"]),
    },
    {
      slug: "lipe-ensina",
      nome: "Lipe Ensina",
      handle: "@llipe.ensina",
      url: "https://instagram.com/llipe.ensina",
      atalho: "Ensina",
      headline: "Carisma é uma habilidade treinável.",
      descricao: "Como gravar, falar e crescer no Instagram do jeito que o Lipe cresceu. Método, não sorte.",
      accent: "ensina",
      provas: [
        { stat: "aliveSeguidores", label: "seguidores" },
        { value: "120.000.000", label: "de alcance orgânico mensal" },
        { value: "5.000", label: "pessoas ensinadas" },
        { stat: "mentoradosSeguidores", label: "seguidores gerados para mentorados" },
      ],
      fotos: {
        principal: { src: "/fotos/lipe-banco.jpg", alt: "Lipe sentado em um banco" },
        secundaria: { src: "/fotos/lipe-close.jpg", alt: "Lipe em close" },
      },
      recorte: recortes.banco,
      ctas: [
        { label: "Roadmap", description: "Os primeiros passos para sair do zero e produzir com direção", href: "https://lp.lipeensina.com.br/roadmap-b1", primary: true },
        { label: "A Senha em 21 Dias", description: "Transforme o que você sabe em conteúdo, mesmo sem nunca ter gravado", href: "https://lp.lipeensina.com.br/s21-a1" },
        { label: "Depoimentos", description: "Quanto os mentorados já cresceram", href: "https://lp.lipeensina.com.br/depoimentos/" },
        { label: "Conhecer o Lipe Ensina", href: "https://lp.lipeensina.com.br/" },
      ],
      posts: posts("lipe-ensina", ["https://instagram.com/llipe.ensina", "https://instagram.com/llipe.ensina", "https://instagram.com/llipe.ensina", "https://instagram.com/llipe.ensina"]),
    },
    {
      slug: "lipe-constroi",
      nome: "Lipe Constrói",
      handle: "@lipe.constroi",
      url: "https://instagram.com/lipe.constroi",
      atalho: "Constrói",
      headline: "A rotina de obra de um engenheiro civil.",
      descricao: "Canteiro, projeto, gestão e os perrengues de quem toca obra de verdade. Para quem constrói ou quer construir.",
      accent: "constroi",
      fotos: {
        principal: { src: "/fotos/lipe-obra-pickup.jpg", alt: "Lipe na frente da pickup, com prédio em obra atrás" },
        secundaria: { src: "/fotos/lipe-obra-capacete.jpg", alt: "Lipe de capacete na rua sendo asfaltada" },
      },
      ctas: [{ label: "Entrar no ConstruSenha", href: "https://construsenha.systeme.io/cadastro", primary: true }],
      posts: posts("lipe-constroi", ["https://instagram.com/lipe.constroi", "https://instagram.com/lipe.constroi", "https://instagram.com/lipe.constroi", "https://instagram.com/lipe.constroi"]),
    },
    {
      slug: "lipe-treina",
      nome: "Lipe Treina",
      handle: "@llipe.treina",
      url: "https://instagram.com/llipe.treina",
      atalho: "Treina",
      headline: "Hyrox, boxe e nutrição.",
      descricao: "Treino de verdade, sem fórmula mágica. O que o Lipe faz para aguentar a rotina, e o que ele come para isso.",
      accent: "treina",
      destaques: ["Hyrox", "Boxe", "Nutrição"],
      fotos: { principal: { src: "/fotos/lipe-treino.jpg", alt: "Lipe treinando" } },
      recorte: recortes.treino,
      ctas: [],
      posts: posts("lipe-treina", ["https://instagram.com/llipe.treina", "https://instagram.com/llipe.treina", "https://instagram.com/llipe.treina", "https://instagram.com/llipe.treina"]),
    },
  ] as const satisfies readonly Versao[],

  /** Cartas do hero, uma por senha (mesma ordem de `senhas`). */
  cartas: {
    /** Destaque: thumb do vídeo mais recente, borda/brilho vermelho e inscritos. */
    youtube: { tipo: "youtube", foto: null, tag: "Novo vídeo" },
    /** Capa do podcast com o vinil atrás. */
    spotify: { tipo: "spotify", foto: null, tag: "Podcast" },
    "lipe-alive": { tipo: "foto", foto: "/fotos/lipe-marina.jpg", posicao: "50% 12%", tag: "Vida e rotina" },
    /** Carta tipográfica: assinatura + seguidores + ícones do Roadmap. */
    "lipe-ensina": { tipo: "ensina", foto: null, tag: "Carisma e conteúdo" },
    /** Selfie de capacete (rosto à direita); a fita "Em obra" fica embaixo, como detalhe. */
    "lipe-constroi": { tipo: "foto", foto: "/fotos/lipe-obra-capacete.jpg", posicao: "78% 45%", tag: "Obra e engenharia", fita: "Em obra" },
    /** Foco no boné e no tênis. */
    "lipe-treina": { tipo: "foto", foto: "/fotos/lipe-banco-treino.jpg", posicao: "50% 40%", tag: "Hyrox, boxe e nutrição" },
  } as Record<string, { tipo: "foto" | "ensina" | "obra" | "youtube" | "spotify"; foto: string | null; posicao?: string; tag: string; fita?: string }>,

  /** Dobra Lipe Alive */
  alive: {
    /** Colunas de posts em movimento: os 12 posts reais mais recentes (src/lib/data/instagram-posts.ts). */
    mural: {
      username: "lipe.alive",
      quantidade: 12,
      /** Fitas adesivas por cima de algumas fotos (índice do post → texto). Pares vão à esquerda, ímpares à direita. */
      fitas: { 0: "Stay Alive", 3: "Pega a senha", 4: "Pega a senha", 7: "Stay Alive", 10: "Stay Alive" } as Record<number, string>,
      verTudo: "Ver tudo no",
      abrir: "Abrir post no Instagram",
      reel: "Reel",
      carrossel: "Carrossel",
      curtidas: "curtidas",
      comentarios: "comentários",
      /** Sem token ou com erro: fotos locais linkando para o perfil. */
      fallback: [
        { src: "/fotos/lipe-marina.jpg", alt: "Lipe na marina" },
        { src: "/fotos/lipe-carro.jpg", alt: "Lipe no carro" },
        { src: "/fotos/lipe-obra-capacete.jpg", alt: "Lipe de capacete na obra", posicao: "78% 45%" },
        { src: "/fotos/lipe-treino.jpg", alt: "Lipe treinando" },
        { src: "/fotos/lipe-banco-treino.jpg", alt: "Lipe no banco da academia" },
        { src: "/fotos/lipe-obra-pickup.jpg", alt: "Lipe na frente da pickup, com prédio em obra atrás", posicao: "45% 70%" },
        { src: "/fotos/lipe-apontando.jpg", alt: "Lipe apontando" },
        { src: "/fotos/lipe-close.jpg", alt: "Lipe em close" },
        { src: "/fotos/lipe-banco.jpg", alt: "Lipe sentado em um banco" },
        { src: "/fotos/lipe-terno.jpg", alt: "Lipe de terno" },
      ] as readonly { src: string; alt: string; posicao?: string }[],
    },
  },

  /** Dobra Spotify (podcast), entre o Lipe Alive e o Lipe Ensina. Episódios de src/lib/data/podcast.ts. */
  spotify: {
    slug: "spotify",
    /** Rótulo do segmento na barra de progresso. */
    atalho: "Spotify",
    nome: "O irmão mais velho que você não teve",
    eyebrow: "Podcast · Spotify",
    handle: "@lipe.alive",
    /** Título em Bebas Neue; `tituloDestaque` sai em vermelho (#E02424, como na capa). */
    titulo: "O irmão mais velho que você",
    tituloDestaque: "não teve",
    /** Capa do podcast: a "capa do disco"; o recorte de baixo (os bonecos) vira o rótulo do vinil. */
    capa: { src: "/fotos/spotify-capa.png", alt: "Capa do podcast O irmão mais velho que você não teve", width: 1380, height: 1380 },
    /** Handle gigante em outline no fundo. */
    fundo: "O irmão mais velho",
    sobre: "Divido experiências que eu tive e que hoje analiso com um humor",
    showId: "033WeA08a87DF3dNK3Nixg",
    url: "https://open.spotify.com/show/033WeA08a87DF3dNK3Nixg",
    /** Feed RSS público (Spotify for Creators/anchor.fm). Hoje o show não tem feed público: `null`. */
    rss: null as string | null,
    avaliacao: { nota: "4,8", total: 23, label: "avaliações" },
    seguir: "Seguir no Spotify",
    ouvir: "Ouvir agora",
    tracklistTitulo: "Episódios",
    tocar: "Tocar",
    fechar: "Fechar player",
    playerTitulo: "Player do Spotify",
    /** Fallback dos episódios (sem ID do Spotify: o play abre o show). */
    episodios: [
      { numero: 66, titulo: "Estudar NUNCA vai ser legal, aceitar isso vai MUDAR sua vida!", duracao: 564 },
      { numero: 65, titulo: "Como nunca mais se sentir TÍMIDO!", duracao: 727 },
      { numero: 64, titulo: "Porque não existe um ENTORPECENTE SAUDÁVEL?", duracao: 545 },
    ] as readonly { numero: number; titulo: string; duracao: number }[],
  },

  /** Dobra YouTube (canal @LipeAlive), entre o hero e o Lipe Alive. Vídeos de src/lib/data/youtube.ts. */
  youtube: {
    slug: "youtube",
    /** Rótulo do segmento na barra de progresso. */
    atalho: "YouTube",
    titulo: "Lipe Alive no YouTube",
    handle: "@LipeAlive",
    frase: "O irmão mais velho que você não teve!",
    url: "https://www.youtube.com/@LipeAlive",
    inscrever: { label: "Inscrever-se", href: "https://www.youtube.com/@LipeAlive?sub_confirmation=1" },
    verCanal: "Ver canal",
    recenteLabel: "Mais recente",
    tocarLabel: "Tocar",
    playerTitle: "Player do YouTube",
  },

  /** Dobra Lipe Ensina (identidade do site lipeensina.com.br) */
  ensina: {
    assinatura: { src: "/marcas/lipe-ensina/assinatura-lipe-ensina-branca.svg", alt: "Lipe Ensina", width: 84, height: 61 },
    roadmapLogo: { src: "/marcas/lipe-ensina/logo-roadmap-branco.svg", alt: "Roadmap", width: 330, height: 81 },
    roadmapTitle: "O caminho do zero ao primeiro real",
    marcos: [
      { n: "01", titulo: "Começar", texto: "Sair do zero com direção, sem travar na primeira gravação.", icone: "/marcas/lipe-ensina/no-comecar.svg" },
      { n: "02", titulo: "Ter ideias", texto: "Nunca mais ficar sem o que postar.", icone: "/marcas/lipe-ensina/no-ter-ideias.svg" },
      { n: "03", titulo: "Conquistar atenção", texto: "Gancho, carisma e ritmo pra segurar quem assiste.", icone: "/marcas/lipe-ensina/no-conquistar-atencao.svg" },
      { n: "04", titulo: "Monetizar", texto: "Transformar audiência em negócio.", icone: "/marcas/lipe-ensina/no-monetizar.svg" },
    ],
    muroTitle: "Quem já pegou a senha",
    /** Perfis reais exibidos no site do Lipe Ensina. */
    mentorados: [
      { handle: "@bernardorocha_01", seguidores: "266 mil", foto: "/marcas/lipe-ensina/perfil-1b.webp" },
      { handle: "@nandassnascimento", seguidores: "264 mil", foto: "/marcas/lipe-ensina/perfil-2b.webp" },
      { handle: "@henriquelogico", seguidores: "619 mil", foto: "/marcas/lipe-ensina/perfil-3c.webp" },
      { handle: "@pedro_tozzi", seguidores: "532 mil", foto: "/marcas/lipe-ensina/perfil-4b.webp" },
      { handle: "@thaleswdias", seguidores: "349 mil", foto: "/marcas/lipe-ensina/perfil-5b.webp" },
      { handle: "@artthurm", seguidores: "171 mil", foto: "/marcas/lipe-ensina/perfil-6b.webp" },
      { handle: "@leticiaimbassahy", seguidores: "92,2 mil", foto: "/marcas/lipe-ensina/perfil-7b.webp" },
      { handle: "@canal.jota", seguidores: "1 mi", foto: "/marcas/lipe-ensina/perfil-8b.webp" },
    ],
    /** Avatares pequenos (150px) de mentorados, do site do Lipe Ensina. Sem número = só o handle. */
    avatares: [
      { handle: "@artthurm", seguidores: "171 mil", foto: "/marcas/lipe-ensina/mentorados/artthurm.webp" },
      { handle: "@henriquelogico", seguidores: "619 mil", foto: "/marcas/lipe-ensina/mentorados/henriquelogico.webp" },
      { handle: "@nandassnascimento", seguidores: "264 mil", foto: "/marcas/lipe-ensina/mentorados/nandassnascimento.webp" },
      { handle: "@thaleswdias", seguidores: "349 mil", foto: "/marcas/lipe-ensina/mentorados/thaleswdias.webp" },
      { handle: "@euribeiroleo", seguidores: null, foto: "/marcas/lipe-ensina/mentorados/euribeiroleo.webp" },
      { handle: "@marceloelzoc", seguidores: null, foto: "/marcas/lipe-ensina/mentorados/marceloelzoc.webp" },
      { handle: "@rodrigoarraisb", seguidores: null, foto: "/marcas/lipe-ensina/mentorados/rodrigoarraisb.webp" },
    ] as readonly { handle: string; seguidores: string | null; foto: string }[],
    contador: { stat: "mentoradosSeguidores", label: "seguidores gerados para mentorados" } as Prova,
    produtosTitle: "Por onde começar",
  },

  /** Dobra Lipe Constrói */
  constroi: {
    fita: "Em obra",
    /** Cotas de CAD em volta da prancheta. */
    cotas: { largura: "12,38 m", altura: "17,12 m", escala: "ESC 1:50", prancha: "PR-01" },
    temasTitle: "Nos reels",
    temas: [
      "Como é separada a energia que entra no apartamento?",
      "Como é colocado o piso da sua casa?",
      "Por que é importante compatibilizar projeto?",
      "Como funciona o sistema de incêndio?",
    ],
    plantaLabel: "Planta baixa",
  },

  /** Dobra Lipe Treina */
  treina: {
    cronometroLabel: "Tempo de treino",
    palavras: ["Hyrox", "Boxe", "Nutrição"],
    frase: "Comfort kills dreams",
    fraseTraducao: "O conforto mata os sonhos.",
  },

  produtos: {
    eyebrow: "Produtos",
    title: "Feito pelo Lipe",
    aliveFinance: {
      nome: "Alive Finance",
      byline: "by MultiCap",
      descricao: "O jeito do Lipe de organizar o dinheiro.",
      href: "https://finance.lipealive.com.br",
      ctaLabel: "Conhecer a Alive Finance",
      logo: { src: "/marcas/alive-finance/logo-horizontal-dark.svg", width: 405, height: 96 },
      simbolo: { src: "/marcas/alive-finance/symbol-white.svg", width: 128, height: 68 },
      cores: { verde: "#1EA076", magenta: "#E6338A", fundo: "#0B1210" },
    },
    bone: {
      nome: "Boné Stay Alive",
      descricao: "O boné da frase que virou lema.",
      badge: "Em breve",
      foto: { src: "/fotos/lipe-banco-treino.jpg", alt: "Lipe de boné Stay Alive" } as Foto,
    },
  },

  publicidade: {
    eyebrow: "Mídia kit",
    title: "Quer anunciar com o Lipe?",
    text: "Marcas que querem falar com mais de 2 milhões de pessoas, do jeito do Lipe. Fala com a equipe:",
    numeros: [
      { stat: "total", label: "seguidores" },
      { value: "120.000.000", label: "de alcance mensal" },
      { value: "4", label: "perfis + YouTube" },
    ] as readonly Prova[],
    email: "lipealive@play9.com.br",
    ctaLabel: "Enviar e-mail",
    recorte: recortes.terno,
  },

  footer: {
    signature: "Stay Alive.",
    links: [
      { label: "@lipe.alive", href: "https://instagram.com/lipe.alive", kind: "instagram" },
      { label: "@llipe.ensina", href: "https://instagram.com/llipe.ensina", kind: "instagram" },
      { label: "@lipe.constroi", href: "https://instagram.com/lipe.constroi", kind: "instagram" },
      { label: "@llipe.treina", href: "https://instagram.com/llipe.treina", kind: "instagram" },
      { label: "YouTube", href: "https://www.youtube.com/@LipeAlive", kind: "youtube" },
    ] as readonly { label: string; href: string; kind: "instagram" | "youtube" }[],
    copyright: "Lipe Alive. Todos os direitos reservados.",
  },

  ui: {
    seguidores: "seguidores",
    inscritos: "inscritos",
    videos: "vídeos",
    seguir: "Seguir no Instagram",
    verPost: "Ver no Instagram",
    verVideo: "Assistir no YouTube",
    reel: "Reel",
    post: "Post",
    postsTitle: "Últimos posts",
    emBreveFoto: "Foto em breve",
    progressoLabel: "Versões do Lipe",
    irPara: "Ir para",
  },
} as const;

export type Site = typeof site;

/** Uma "senha" do hero: dobra com número, nome no painel, cor e handle do avatar no story. */
export type SenhaHero = { slug: string; nome: string; atalho: string; accent: Accent | "youtube" | "spotify"; handle: string };

const [alive, ensina, constroi, treina] = site.versoes;
const daVersao = (v: (typeof site.versoes)[number]): SenhaHero => ({ slug: v.slug, nome: v.nome, atalho: v.atalho, accent: v.accent, handle: v.handle });

/**
 * ORDEM ÚNICA do hero = ordem das dobras na página. Painel de senha (01…06), celular de stories,
 * cartas e barra de progresso leem daqui. O YouTube é a senha 01 (destaque).
 */
export const senhas: readonly SenhaHero[] = [
  { slug: site.youtube.slug, nome: site.youtube.atalho, atalho: site.youtube.atalho, accent: "youtube", handle: site.youtube.handle },
  daVersao(alive),
  { slug: site.spotify.slug, nome: site.spotify.atalho, atalho: site.spotify.atalho, accent: "spotify", handle: site.spotify.handle },
  daVersao(ensina),
  daVersao(constroi),
  daVersao(treina),
];
export type VersaoSlug = (typeof site.versoes)[number]["slug"];

export function mailto(email: string, subject?: string) {
  return subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
}
