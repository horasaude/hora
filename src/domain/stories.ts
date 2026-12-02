// Stories da comunidade: agrupa por autora, a dela primeiro, depois quem tem story não visto.

export const STORIES_POR_DIA = 3

export type StoryBase = {
  id: string
  perfilId: string
  autor: string
  minha: boolean
  visto: boolean
  criadoEm: string
}

export type GrupoStories<T extends StoryBase> = {
  perfilId: string
  autor: string
  minha: boolean
  /** Algum story do grupo ainda não foi visto por ela. */
  novo: boolean
  stories: T[]
}

/** Grupos por autora, cada um em ordem de publicação; a dela primeiro, depois os com novidade, depois os mais recentes. */
export function agruparStories<T extends StoryBase>(lista: T[]): GrupoStories<T>[] {
  const mapa = new Map<string, GrupoStories<T>>()
  for (const s of [...lista].sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))) {
    const g = mapa.get(s.perfilId) ?? {
      perfilId: s.perfilId,
      autor: s.autor,
      minha: s.minha,
      novo: false,
      stories: [],
    }
    g.stories.push(s)
    g.novo = g.novo || (!s.visto && !s.minha)
    mapa.set(s.perfilId, g)
  }
  const ultimo = (g: GrupoStories<T>) => g.stories.at(-1)?.criadoEm ?? ''
  return [...mapa.values()].sort(
    (a, b) =>
      Number(b.minha) - Number(a.minha) ||
      Number(b.novo) - Number(a.novo) ||
      ultimo(b).localeCompare(ultimo(a)),
  )
}

/** Primeiro story não visto do grupo (ou o primeiro, se já viu todos). */
export function inicioDoGrupo<T extends StoryBase>(g: GrupoStories<T>): number {
  const i = g.stories.findIndex((s) => !s.visto && !s.minha)
  return i < 0 ? 0 : i
}

/** Quantos stories ela ainda pode postar hoje. */
export function storiesRestantes(minhasHoje: number): number {
  return Math.max(0, STORIES_POR_DIA - minhasHoje)
}
