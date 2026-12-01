import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AvisoErro, Campo, Janela, RodapeSalvar } from '@/components/ui'
import { metaValida, OBJETIVOS_QUIZ, type ObjetivoQuiz } from '@/domain/quiz'
import { useDefinirObjetivo } from '../hooks/useMeuPlano'
import { textos } from '../textos'

const t = textos.escolha

type Props = {
  aoFechar: () => void
  inicial?: { objetivo: ObjetivoQuiz | null; peso: number | null; meta: number | null }
}

const numero = (v: string) => (v.trim() ? Number(v.replace(',', '.')) : NaN)

/** Erro dos pesos digitados, ou null quando estão certos. */
function erroDosPesos(objetivo: ObjetivoQuiz, peso: number, meta: number) {
  if (!(peso >= 30 && peso <= 300)) return t.erroPeso
  if (objetivo !== 'manter' && !metaValida(objetivo, peso, meta)) return t.erroMeta
  return null
}

/** As 4 opções do quiz em cartões de rádio. */
function Opcoes({ valor, aoMudar }: { valor: ObjetivoQuiz; aoMudar: (o: ObjetivoQuiz) => void }) {
  return (
    <div role="radiogroup" aria-label={t.titulo} className="grid gap-2 sm:grid-cols-2">
      {OBJETIVOS_QUIZ.map((o) => (
        <label
          key={o}
          className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-linha bg-white px-4 text-sm font-semibold text-tinta has-checked:border-ora has-checked:ring-1 has-checked:ring-ora"
        >
          <input
            type="radio"
            name="objetivo"
            className="size-4 accent-ora"
            checked={valor === o}
            onChange={() => aoMudar(o)}
          />
          {textos.objetivos[o]}
        </label>
      ))}
    </div>
  )
}

/** Janela do objetivo: as 4 opções do quiz, o peso de hoje e a meta (manter não pede meta). */
export function EscolhaObjetivo({ aoFechar, inicial }: Props) {
  const [objetivo, setObjetivo] = useState<ObjetivoQuiz>(inicial?.objetivo ?? 'sem_caneta')
  const [peso, setPeso] = useState(inicial?.peso ? String(inicial.peso) : '')
  const [meta, setMeta] = useState(inicial?.meta ? String(inicial.meta) : '')
  const [erro, setErro] = useState<string | null>(null)
  const salvar = useDefinirObjetivo()
  const navegar = useNavigate()
  const enviar = () => {
    const [p, m] = [numero(peso), numero(meta)]
    const problema = erroDosPesos(objetivo, p, m)
    if (problema) return setErro(problema)
    setErro(null)
    salvar.mutate(
      { objetivo, peso: p, meta: objetivo === 'manter' ? null : m },
      {
        onSuccess: () => {
          aoFechar()
          navegar('/app/meu-plano')
        },
        onError: () => setErro(t.falha),
      },
    )
  }
  return (
    <Janela
      titulo={t.titulo}
      aoFechar={aoFechar}
      rodape={
        <RodapeSalvar
          aoCancelar={aoFechar}
          aoSalvar={enviar}
          salvando={salvar.isPending}
          textos={t}
        />
      }
    >
      <Opcoes valor={objetivo} aoMudar={setObjetivo} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Campo
          rotulo={t.peso}
          name="peso"
          inputMode="decimal"
          value={peso}
          onChange={(e) => setPeso(e.target.value)}
        />
        {objetivo !== 'manter' && (
          <Campo
            rotulo={t.meta}
            name="meta"
            inputMode="decimal"
            value={meta}
            onChange={(e) => setMeta(e.target.value)}
          />
        )}
      </div>
      <AvisoErro texto={erro} />
    </Janela>
  )
}
