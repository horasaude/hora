import { useEffect, useMemo, useState } from 'react'
import { AvisoErro, EscolherFoto, Janela, RodapeSalvar } from '@/components/ui'
import type { FotosAntesDepois } from '../api/antesDepois.api'
import { useEnviarAntesDepois } from '../hooks/useAntesDepois'
import { FOTOS, textos as t } from '../textos'

type Chave = keyof FotosAntesDepois

/** As 4 fotos (antes e hoje, de frente e de lado) e a autorização de uso. */
export function JanelaAntesDepois({ aoFechar }: { aoFechar: () => void }) {
  const [fotos, setFotos] = useState<Partial<FotosAntesDepois>>({})
  const [autoriza, setAutoriza] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const enviar = useEnviarAntesDepois()
  const salvar = () => {
    const completas = FOTOS.every((f) => fotos[f.id])
    if (!completas) return setAviso(t.faltaFoto)
    if (!autoriza) return setAviso(t.faltaAutorizar)
    setAviso(null)
    enviar.mutate({ fotos: fotos as FotosAntesDepois, autoriza }, { onSuccess: aoFechar })
  }
  return (
    <Janela
      titulo={t.janela}
      aoFechar={aoFechar}
      rodape={
        <RodapeSalvar
          aoCancelar={aoFechar}
          aoSalvar={salvar}
          salvando={enviar.isPending}
          textos={{ cancelar: t.cancelar, salvar: t.salvar, salvando: t.salvando }}
        />
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          {FOTOS.map((f) => (
            <div key={f.id} className="flex flex-col gap-2">
              <span className="text-sm font-bold text-tinta">{f.rotulo}</span>
              <Previa arquivo={fotos[f.id]} rotulo={f.rotulo} />
              <EscolherFoto
                rotulo={fotos[f.id] ? t.trocar : t.escolher}
                escolhida={Boolean(fotos[f.id])}
                aoEscolher={(a) => setFotos({ ...fotos, [f.id as Chave]: a })}
              />
            </div>
          ))}
        </div>
        <label className="flex items-start gap-3 text-[15px] text-tinta">
          <input
            type="checkbox"
            className="mt-1 size-5 shrink-0 accent-[#2c4c44]"
            checked={autoriza}
            onChange={(e) => setAutoriza(e.target.checked)}
          />
          {t.autoriza}
        </label>
        <AvisoErro texto={aviso ?? (enviar.isError ? t.erro : null)} />
      </div>
    </Janela>
  )
}

function Previa({ arquivo, rotulo }: { arquivo?: File; rotulo: string }) {
  const atual = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : null), [arquivo])
  useEffect(() => () => void (atual && URL.revokeObjectURL(atual)), [atual])
  return (
    <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-trilho">
      {atual && <img src={atual} alt={rotulo} className="size-full object-cover" />}
    </div>
  )
}
