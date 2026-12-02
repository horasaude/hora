import { useEffect, useId, useMemo, useState } from 'react'
import { AvisoErro, EscolherFoto, Janela, RodapeSalvar } from '@/components/ui'
import { usePublicarStory } from '../hooks/useStories'
import { textos as t } from '../textos'

type Props = { restantes: number; aoFechar: () => void }

function usePrevia(arquivo: File | null) {
  const url = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : null), [arquivo])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])
  return url
}

type Legenda = { legenda: string; setLegenda: (v: string) => void; restantes: number }

function CampoLegenda({ legenda, setLegenda, restantes }: Legenda) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {t.legenda}
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={150}
        value={legenda}
        onChange={(e) => setLegenda(e.target.value)}
        className="rounded-xl border border-linha bg-white px-4 py-3 text-[15px] focus:border-ora focus:outline-none"
      />
      <p className="text-[13px] text-suave">{restantes > 0 ? t.restantes(restantes) : t.limite}</p>
      <p className="text-[13px] text-suave">{t.some}</p>
    </div>
  )
}

/** Janela de postar: foto (câmera ou galeria), legenda curta e Publicar. Limite de 3 por dia no banco. */
export function PostarStory({ restantes, aoFechar }: Props) {
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [legenda, setLegenda] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const previa = usePrevia(arquivo)
  const publicar = usePublicarStory()
  const salvar = () => {
    if (restantes <= 0) return setAviso(t.limite)
    if (!arquivo) return setAviso(t.semFoto)
    setAviso(null)
    publicar.mutate(
      { arquivo, legenda: legenda.trim() },
      {
        onSuccess: aoFechar,
        onError: (e) => setAviso(/3 stories/.test(String(e?.message)) ? t.limite : t.erroPublicar),
      },
    )
  }
  return (
    <Janela
      titulo={t.novoStory}
      aoFechar={aoFechar}
      rodape={
        <RodapeSalvar
          aoCancelar={aoFechar}
          aoSalvar={salvar}
          salvando={publicar.isPending}
          textos={{ cancelar: t.cancelar, salvar: t.publicar, salvando: t.publicando }}
        />
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="grid aspect-[9/16] max-h-[40vh] place-items-center overflow-hidden rounded-[18px] bg-trilho sm:max-h-[420px]">
            {previa && <img src={previa} alt={t.previa} className="size-full object-cover" />}
          </div>
          <EscolherFoto
            rotulo={previa ? t.trocar : t.tirar}
            escolhida={Boolean(previa)}
            camera={false}
            aoEscolher={setArquivo}
          />
        </div>
        <CampoLegenda legenda={legenda} setLegenda={setLegenda} restantes={restantes} />
      </div>
      <AvisoErro texto={aviso} />
    </Janela>
  )
}
