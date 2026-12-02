import { useState } from 'react'
import { AvisoErro, BotaoBrilho, Cartao, Carregando, ErroCarregar } from '@/components/ui'
import type { Balanco, HabitoBalanco } from '../api/balanco.api'
import { useAberturaBalanco, useBalanco, useSalvarBalanco } from '../hooks/useBalanco'
import { tb } from '../textosBalanco'

type Opcao = { valor: number; rotulo: string }

function Escolha({
  titulo,
  opcoes,
  valor,
  aoMudar,
}: {
  titulo: string
  opcoes: Opcao[]
  valor: number | null
  aoMudar: (v: number) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-bold text-tinta">{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button
            key={o.valor}
            type="button"
            aria-pressed={valor === o.valor}
            onClick={() => aoMudar(o.valor)}
            className={`min-h-9 rounded-full px-4 text-[13px] font-bold ${valor === o.valor ? 'brilho brilho-verde' : 'border border-linha bg-white text-suave'}`}
          >
            {o.rotulo}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Formulario({
  dia,
  habitos,
  inicial,
}: {
  dia: string
  habitos: HabitoBalanco[]
  inicial: Balanco | null
}) {
  const [b, setB] = useState<Balanco>(inicial ?? { sono: null, fome: null, habitos: [] })
  const salvar = useSalvarBalanco(dia)
  const marcar = (id: string) =>
    setB({
      ...b,
      habitos: b.habitos.includes(id) ? b.habitos.filter((h) => h !== id) : [...b.habitos, id],
    })
  return (
    <div className="flex flex-col gap-5">
      <Escolha
        titulo={tb.sono}
        opcoes={tb.opcoesSono}
        valor={b.sono}
        aoMudar={(sono) => setB({ ...b, sono })}
      />
      <Escolha
        titulo={tb.fome}
        opcoes={tb.opcoesFome}
        valor={b.fome}
        aoMudar={(fome) => setB({ ...b, fome })}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-bold text-tinta">{tb.habitos}</legend>
        {habitos.map((h) => (
          <label
            key={h.id}
            className="flex min-h-10 items-center gap-3 rounded-xl border border-linha px-3 text-[15px]"
          >
            <input
              type="checkbox"
              className="size-5 accent-[#2c4c44]"
              checked={b.habitos.includes(h.id)}
              onChange={() => marcar(h.id)}
            />
            {h.nome}
          </label>
        ))}
      </fieldset>
      <BotaoBrilho tom="verde" disabled={salvar.isPending} onClick={() => salvar.mutate(b)}>
        {inicial ? tb.atualizar : tb.salvar}
      </BotaoBrilho>
      {salvar.isSuccess && (
        <p role="status" className="text-sm font-bold text-verde-escuro">
          {tb.ganhou(salvar.data)}
        </p>
      )}
      <AvisoErro texto={salvar.isError ? tb.erro : null} />
    </div>
  )
}

/** Balanço do dia: abre às 18h; sono, fome e hábitos (2 pontos cada, regra no banco). */
export function BalancoDoDia() {
  const { dia, aberto } = useAberturaBalanco()
  const { habitos, meu } = useBalanco(dia, aberto)
  return (
    <Cartao className="flex flex-col gap-4">
      <h2 className="text-[17px] font-bold text-verde-escuro">{tb.titulo}</h2>
      {!aberto ? (
        <p className="text-[15px] text-suave">{tb.fechado}</p>
      ) : habitos.isPending || meu.isPending ? (
        <Carregando texto={tb.titulo} blocos={1} />
      ) : habitos.isError || meu.isError ? (
        <ErroCarregar
          texto={tb.erroCarregar}
          tentar={tb.tentar}
          aoTentar={() => void habitos.refetch().then(() => meu.refetch())}
        />
      ) : (
        <Formulario dia={dia} habitos={habitos.data} inicial={meu.data} />
      )}
    </Cartao>
  )
}
