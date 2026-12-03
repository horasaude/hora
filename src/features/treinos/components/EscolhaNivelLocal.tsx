import { useState } from 'react'
import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import { NIVEIS, type Nivel } from '@/domain/treinos'
import { useSalvarPreferencias } from '../hooks/useTreinos'
import { textos } from '../textos'

const t = textos.escolha

function Opcao({
  nome,
  texto,
  escolhida,
  aoEscolher,
}: {
  nome: string
  texto: string
  escolhida: boolean
  aoEscolher: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={escolhida}
      onClick={aoEscolher}
      className={`flex min-h-20 flex-col items-start justify-center gap-1 rounded-[20px] border-2 px-5 py-4 text-left transition ${escolhida ? 'border-coral bg-[#FFF4EF]' : 'border-linha bg-white hover:border-[#F2B9A3]'}`}
    >
      <span className="text-[17px] font-bold text-tinta">{nome}</span>
      <span className="text-sm text-suave">{texto}</span>
    </button>
  )
}

/** Escolha opcional do nível (Ver os indicados para mim); o local é sempre academia. Fechar só fecha. */
export function EscolhaNivelLocal({ aoFechar }: { aoFechar: () => void }) {
  const [nivel, setNivel] = useState<Nivel | null>(null)
  const salvar = useSalvarPreferencias()
  const concluir = () => nivel && salvar.mutate({ treino_nivel: nivel, treino_local: 'academia' })
  const rodape = (
    <BotaoBrilho tom="coral" disabled={!nivel || salvar.isPending} onClick={concluir}>
      {salvar.isPending ? t.salvando : t.pronto}
    </BotaoBrilho>
  )
  return (
    <Janela titulo={t.titulo} aoFechar={aoFechar} rodape={rodape}>
      <div className="flex flex-col gap-4 font-sistema">
        <h2 className="text-xl font-bold text-verde-escuro">{t.nivel}</h2>
        <div className="grid gap-3">
          {(Object.keys(NIVEIS) as Nivel[]).map((n) => (
            <Opcao
              key={n}
              nome={NIVEIS[n]}
              texto={textos.niveisTexto[n]}
              escolhida={nivel === n}
              aoEscolher={() => setNivel(n)}
            />
          ))}
        </div>
        <AvisoErro texto={salvar.isError ? t.erro : null} />
      </div>
    </Janela>
  )
}
