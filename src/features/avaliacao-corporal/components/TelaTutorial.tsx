import { useState } from 'react'
import { BotaoBrilho, EscolherFoto } from '@/components/ui'
import { destravarVoz } from '@/lib/voz'
import { passosFinais, tutorial } from '../textosEscaneamento'
import { FotoPasso, Ilustracao } from './Ilustracao'

/** Uma tela do passo a passo: título, explicação e o certo e errado. */
export function TelaTutorial({ indice }: { indice: number }) {
  const tela = tutorial[indice]
  if (!tela) return null
  return (
    <div className="flex flex-col gap-4 text-[16px] leading-relaxed">
      <h3 className="text-[20px] font-bold text-verde-escuro">{tela.titulo}</h3>
      <p>{tela.texto}</p>
      {tela.desenho && tela.rotulos && <Ilustracao desenho={tela.desenho} rotulos={tela.rotulos} />}
      {tela.foto && <FotoPasso nome={tela.foto} alt={tela.titulo} />}
      {tela.lista && (
        <ul className="grid grid-cols-2 gap-2">
          {tela.lista.map((item) => (
            <li
              key={item}
              className="rounded-xl border-2 border-terracota bg-terracota-suave px-3 py-2 text-[15px] font-bold text-terracota-escuro"
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Teste do som: a voz guia o escaneamento, então precisa ouvir. O toque também libera o áudio. */
export function TelaSom() {
  const t = passosFinais.som
  const [testou, setTestou] = useState(false)
  return (
    <div className="flex flex-col gap-4 text-[16px] leading-relaxed">
      <h3 className="text-[20px] font-bold text-verde-escuro">{t.titulo}</h3>
      <p>{t.texto}</p>
      <div>
        <BotaoBrilho
          tom="escuro"
          onClick={() => {
            destravarVoz()
            setTestou(true)
          }}
        >
          {t.testar}
        </BotaoBrilho>
      </div>
      {testou && <p className="text-[15px] text-suave">{t.naoOuvi}</p>}
    </div>
  )
}

type Escanear = {
  aoComecar: () => void
  fotos: [File | null, File | null]
  aoEscolher: (i: 0 | 1, f: File | null) => void
}

/** Última tela: o resumo do que vai acontecer, o botão de começar e as fotos da galeria. */
export function TelaEscanear({ aoComecar, fotos, aoEscolher }: Escanear) {
  const t = passosFinais.escanear
  return (
    <div className="flex flex-col gap-4 text-[16px] leading-relaxed">
      <h3 className="text-[20px] font-bold text-verde-escuro">{t.titulo}</h3>
      <ol className="flex list-decimal flex-col gap-1.5 pl-5">
        {t.passos.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ol>
      <div>
        <BotaoBrilho tom="escuro" onClick={aoComecar}>
          {t.comecar}
        </BotaoBrilho>
      </div>
      <p className="mt-2 text-[15px] font-bold text-suave">{t.galeria}</p>
      <div className="flex flex-wrap gap-2">
        {([0, 1] as const).map((i) => (
          <EscolherFoto
            key={i}
            rotulo={i === 0 ? t.frente : t.lado}
            escolhida={Boolean(fotos[i])}
            tom="cinza"
            camera={false}
            aoEscolher={(f) => aoEscolher(i, f)}
          />
        ))}
      </div>
    </div>
  )
}
