import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AvisoErro, BotaoBrilho, Cartao, Carregando, ErroCarregar } from '@/components/ui'
import { useHoje, usePontosDoDia } from '../hooks/useCheckin'
import { useSalvarSuplementacao, useSuplementacao } from '../hooks/useSuplementacao'
import { SUPLEMENTOS, ts } from '../textosSuplementos'

function Formulario({ dia, inicial }: { dia: string; inicial: string[] }) {
  const [itens, setItens] = useState<string[]>(inicial)
  const [aviso, setAviso] = useState<string | null>(null)
  const salvar = useSalvarSuplementacao(dia)
  const marcar = (id: string) =>
    setItens(itens.includes(id) ? itens.filter((x) => x !== id) : [...itens, id])
  const enviar = () => {
    if (!itens.length) return setAviso(ts.falta)
    setAviso(null)
    salvar.mutate(itens)
  }
  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-bold text-tinta">{ts.pergunta}</legend>
        <div className="flex flex-wrap gap-2">
          {SUPLEMENTOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={itens.includes(s.id)}
              onClick={() => marcar(s.id)}
              className={`min-h-9 rounded-full px-4 text-[13px] font-bold ${itens.includes(s.id) ? 'brilho brilho-verde' : 'border border-linha bg-white text-suave'}`}
            >
              {s.nome}
            </button>
          ))}
        </div>
      </fieldset>
      <BotaoBrilho tom="verde" disabled={salvar.isPending} onClick={enviar}>
        {inicial.length ? ts.atualizar : ts.salvar}
      </BotaoBrilho>
      {salvar.isSuccess && (
        <p role="status" className="text-sm font-bold text-verde-escuro">
          {ts.ganhou(salvar.data)}
        </p>
      )}
      <AvisoErro texto={aviso ?? (salvar.isError ? ts.erro : null)} />
    </div>
  )
}

/** Suplementação do dia: ela marca o que tomou (pontos uma vez por dia, regra no banco). */
export function Suplementacao() {
  const dia = useHoje()
  const meu = useSuplementacao(dia)
  const pontos = usePontosDoDia().data?.find((r) => r.acao === 'suplementacao')?.pontos ?? 0
  return (
    <Cartao className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-bold text-verde-escuro">{ts.titulo}</h2>
          {pontos > 0 && <p className="text-[13px] text-suave">{ts.vale(pontos)}</p>}
        </div>
        {meu.data && meu.data.length > 0 && (
          <span className="text-[13px] font-bold text-[#167a50]">{ts.feito}</span>
        )}
      </div>
      {meu.isPending ? (
        <Carregando texto={ts.titulo} blocos={1} />
      ) : meu.isError ? (
        <ErroCarregar texto={ts.erroCarregar} tentar={ts.tentar} aoTentar={() => meu.refetch()} />
      ) : (
        <Formulario key={meu.data.join(',')} dia={dia} inicial={meu.data} />
      )}
      <Link to="/app#consulta" className="text-[13px] font-bold text-[#167a50] hover:underline">
        {ts.consulta}
      </Link>
    </Cartao>
  )
}
