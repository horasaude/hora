import { useEffect, useMemo, useState } from 'react'
import { BotaoBrilho, EscolherFoto } from '@/components/ui'
import { pedirSensor } from '@/lib/sensorNivel'
import { destravarVoz } from '@/lib/voz'
import { textos } from '../textos'
import { CameraGuiada } from './CameraGuiada'
import { Silhueta } from './Silhueta'

type Props = {
  lado: boolean
  arquivo: File | null
  aoEscolher: (f: File | null) => void
  aoTirar: (f: File) => void
  /** Abre a câmera direto (quando acabou de tirar a de frente). */
  abrirCamera?: boolean
}

/** Passo da foto: o passo a passo da pose, a câmera com contagem e, se preferir, a galeria. */
export function PassoFoto({ lado, arquivo, aoEscolher, aoTirar, abrirCamera = false }: Props) {
  const t = textos.fotos
  const [camera, setCamera] = useState(abrirCamera)
  const previa = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : null), [arquivo])
  useEffect(() => () => void (previa && URL.revokeObjectURL(previa)), [previa])
  return (
    <div className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
      <div className="flex aspect-[3/5] max-h-72 items-center justify-center overflow-hidden rounded-2xl bg-[#f3f5f2] sm:max-h-none">
        {previa ? (
          <img src={previa} alt={lado ? t.lado : t.frente} className="h-full w-full object-cover" />
        ) : (
          <Silhueta lado={lado} className="h-4/5 text-[#c9d6ce]" />
        )}
      </div>
      <div className="flex flex-col gap-3 text-[15px]">
        <p className="text-base font-bold text-verde-escuro">
          {lado ? t.tituloLado : t.tituloFrente}
        </p>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5">
          {[lado ? t.poseLado : t.poseFrente, ...t.guia].map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ol>
        <div className="mt-1 flex flex-wrap gap-2">
          <BotaoBrilho
            tom={arquivo ? 'cinza' : 'escuro'}
            onClick={() => {
              destravarVoz()
              void pedirSensor().finally(() => setCamera(true))
            }}
          >
            {arquivo ? t.tirarDeNovo : t.abrirCamera}
          </BotaoBrilho>
          <EscolherFoto
            rotulo={t.galeria}
            escolhida={false}
            tom="cinza"
            camera={false}
            aoEscolher={aoEscolher}
          />
        </div>
      </div>
      {camera && (
        <CameraGuiada
          lado={lado}
          aoFechar={() => setCamera(false)}
          aoTirar={(f) => {
            setCamera(false)
            aoTirar(f)
          }}
        />
      )}
    </div>
  )
}
