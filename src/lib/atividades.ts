// Atividades físicas do check-in de treino. Ela pode marcar mais de uma; o banco guarda os ids separados por vírgula.
// O desenho de cada uma (viewBox 0 0 48 48, só traço) entra na arte do story.

export const ATIVIDADES = [
  {
    id: 'musculacao',
    nome: 'Musculação',
    desenho: 'M6 20v8M42 20v8M11 14v20M37 14v20M16 17v14M32 17v14M16 24h16',
  },
  {
    id: 'caminhada',
    nome: 'Caminhada',
    desenho: 'M26 6a3 3 0 1 0 0 .1M25 13l-3 13 6 6 2 11M22 26l-4 17M24 16l-7 5-1 7M25 16l6 7 6 1',
  },
  {
    id: 'corrida',
    nome: 'Corrida',
    desenho:
      'M30 5a3 3 0 1 0 0 .1M27 12l-6 12 7 5-2 13M21 24l-9 4-4 0M25 14l-8 1-4 6M28 13l5 8 8 1',
  },
  {
    id: 'funcional',
    nome: 'Funcional',
    desenho: 'M18 16a6 6 0 0 1 12 0M16 18h16M12 30a12 12 0 1 0 24 0a12 12 0 1 0-24 0',
  },
  {
    id: 'hyrox',
    nome: 'Hyrox',
    desenho: 'M6 36h30l6-8M10 36V26h20v10M14 26l6-10h8M30 30l12-14M38 16h6',
  },
  {
    id: 'beach_tennis',
    nome: 'Beach tennis',
    desenho: 'M8 19a11 11 0 1 0 22 0a11 11 0 1 0-22 0M27 27l12 13M38 9a3.5 3.5 0 1 0 0 .1',
  },
  {
    id: 'bike_indoor',
    nome: 'Bike indoor',
    desenho:
      'M8 40h32M28 31a6 6 0 1 0 12 0a6 6 0 1 0-12 0M14 40l4-24M12 16h10M18 25h14l4-13M33 12h7M32 25l2 6',
  },
  {
    id: 'pilates',
    nome: 'Pilates',
    desenho: 'M10 26a3 3 0 1 0 0 .1M13 28l10 2 10-12M23 30l12 4M6 40h36M8 36h32',
  },
  {
    id: 'yoga',
    nome: 'Yoga',
    desenho: 'M24 7a3 3 0 1 0 0 .1M24 14v14M24 18l-10 8M24 18l10 8M10 36l14-6 14 6M10 36h28',
  },
  { id: 'outro', nome: 'Outro', desenho: 'M24 6l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z' },
] as const

export type Atividade = (typeof ATIVIDADES)[number]

/** Lê o texto do banco ("musculacao,yoga") e devolve as atividades conhecidas, na ordem da lista. */
export function atividadesDe(texto: string | null | undefined): Atividade[] {
  const ids = new Set((texto ?? '').split(',').map((x) => x.trim()))
  return ATIVIDADES.filter((a) => ids.has(a.id))
}

/** Nomes para mostrar: "Musculação + Yoga". Texto antigo fora da lista aparece como veio. */
export function nomesDasAtividades(texto: string | null | undefined): string {
  const lista = atividadesDe(texto)
  return lista.length ? lista.map((a) => a.nome).join(' + ') : (texto ?? '')
}
