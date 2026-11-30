import type { ReactNode } from 'react'
import { BLOCOS, type Bloco } from '../tipos'
import { textos } from '../textos'

type Props = {
  bloco: Bloco
  /** 0 a 1: quanto do bloco atual já foi. */
  andamento: number
  aoVoltar?: () => void
  children: ReactNode
  /** Botão fixo no rodapé (Continuar, Próximo passo). */
  rodape?: ReactNode
}

/** Topo com voltar, logo e as 4 barrinhas dos blocos; conteúdo no meio e botão fixo embaixo. */
export function Moldura({ bloco, andamento, aoVoltar, children, rodape }: Props) {
  const atual = BLOCOS.indexOf(bloco)
  return (
    <main className="flex min-h-dvh flex-col bg-[#0b100e] font-texto text-creme">
      <header className="sticky top-0 z-10 bg-[#0b100e]/95 px-5 pt-4 pb-3 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            onClick={aoVoltar}
            disabled={!aoVoltar}
            aria-label={textos.voltar}
            className="grid size-9 place-items-center rounded-full border border-white/15 text-lg disabled:opacity-0"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <img src="/logo-ora-clara.svg" alt="ORA" className="h-6" />
          <span className="ml-auto text-xs tracking-[0.18em] text-white/50 uppercase">{bloco}</span>
        </div>
        <div className="mx-auto mt-3 flex max-w-xl gap-1.5" aria-hidden="true">
          {BLOCOS.map((b, i) => (
            <span key={b} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-verde-vivo transition-all"
                style={{
                  width: `${i < atual ? 100 : i === atual ? Math.max(6, andamento * 100) : 0}%`,
                }}
              />
            </span>
          ))}
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pt-6 pb-32">{children}</div>
      {rodape && (
        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0b100e] via-[#0b100e] to-transparent px-5 pt-8 pb-6">
          <div className="mx-auto max-w-xl">{rodape}</div>
        </div>
      )}
    </main>
  )
}

/** Botão claro do quiz, largo, como no modelo. */
export function BotaoQuiz({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-13 w-full rounded-full bg-creme px-6 text-sm font-bold tracking-[0.14em] text-[#0b100e] uppercase transition hover:bg-white disabled:bg-white/15 disabled:text-white/40"
    >
      {children}
    </button>
  )
}

/** Título e subtítulo da tela. */
export function Cabeca({ titulo, sub }: { titulo: string; sub?: string }) {
  return (
    <div className="mb-6 text-center">
      <h1 className="font-titulo text-2xl leading-snug text-creme sm:text-3xl">{titulo}</h1>
      {sub && <p className="mt-2 text-sm text-white/55">{sub}</p>}
    </div>
  )
}
