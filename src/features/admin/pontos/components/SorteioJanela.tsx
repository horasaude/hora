import { useState } from 'react'
import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import { deCampoBrasilia, paraCampoBrasilia } from '@/lib/datas'
import { salvarSorteio, type SorteioForm, type SorteioPainel } from '../api/sorteios.api'
import { useAcaoPontos } from '../hooks/usePontos'
import { tso } from '../textosSorteios'

const c = tso.campos
const classe = 'min-h-10 rounded-xl border border-linha px-3'

function Campo({
  rotulo,
  children,
  largo,
}: {
  rotulo: string
  children: React.ReactNode
  largo?: boolean
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm ${largo ? 'sm:col-span-2' : ''}`}>
      <span className="font-medium">{rotulo}</span>
      {children}
    </label>
  )
}

type Valores = {
  titulo: string
  premio: string
  detalhe: string
  quando: string
  desde: string
  minimo: string
}
type Mudar = (k: keyof Valores) => (e: { target: { value: string } }) => void

function Campos({ f, mudar }: { f: Valores; mudar: Mudar }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo rotulo={c.titulo}>
        <input className={classe} maxLength={80} value={f.titulo} onChange={mudar('titulo')} />
      </Campo>
      <Campo rotulo={c.premio}>
        <input className={classe} maxLength={120} value={f.premio} onChange={mudar('premio')} />
      </Campo>
      <Campo rotulo={c.detalhe} largo>
        <input className={classe} maxLength={300} value={f.detalhe} onChange={mudar('detalhe')} />
      </Campo>
      <Campo rotulo={c.quando}>
        <input
          type="datetime-local"
          className={classe}
          value={f.quando}
          onChange={mudar('quando')}
        />
      </Campo>
      <Campo rotulo={c.minimo}>
        <input inputMode="numeric" className={classe} value={f.minimo} onChange={mudar('minimo')} />
      </Campo>
      <Campo rotulo={c.desde}>
        <input type="date" className={classe} value={f.desde} onChange={mudar('desde')} />
      </Campo>
    </div>
  )
}

type Props = { sorteio: SorteioPainel | null; aoFechar: () => void }

/** Criar ou editar sorteio (com Cancelar e Salvar no rodapé). */
export function SorteioJanela({ sorteio, aoFechar }: Props) {
  const salvar = useAcaoPontos(salvarSorteio)
  const [f, setF] = useState<Valores>({
    titulo: sorteio?.titulo ?? '',
    premio: sorteio?.premio ?? '',
    detalhe: sorteio?.detalhe ?? '',
    quando: sorteio ? paraCampoBrasilia(new Date(sorteio.sorteia_em)) : '',
    desde: sorteio?.conta_desde ?? '',
    minimo: String(sorteio?.pontos_minimos ?? 0),
  })
  const [invalido, setInvalido] = useState(false)
  const mudar: Mudar = (k) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: e.target.value })
  const enviar = () => {
    const quando = deCampoBrasilia(f.quando)
    if (f.titulo.trim().length < 3 || f.premio.trim().length < 2 || !quando)
      return setInvalido(true)
    const d: SorteioForm = {
      id: sorteio?.id,
      titulo: f.titulo.trim(),
      premio: f.premio.trim(),
      detalhe: f.detalhe.trim() || null,
      sorteia_em: quando.toISOString(),
      conta_desde: f.desde || null,
      pontos_minimos: Math.max(0, Math.round(Number(f.minimo) || 0)),
    }
    salvar.mutate(d, { onSuccess: aoFechar })
  }
  return (
    <Janela
      titulo={sorteio ? tso.editar : tso.novo}
      aoFechar={aoFechar}
      rodape={
        <>
          <BotaoBrilho tom="cinza" onClick={aoFechar}>
            {tso.cancelar}
          </BotaoBrilho>
          <BotaoBrilho tom="verde" disabled={salvar.isPending} onClick={enviar}>
            {tso.salvar}
          </BotaoBrilho>
        </>
      }
    >
      <Campos f={f} mudar={mudar} />
      <AvisoErro texto={invalido ? tso.invalido : salvar.isError ? tso.erro : null} />
    </Janela>
  )
}
