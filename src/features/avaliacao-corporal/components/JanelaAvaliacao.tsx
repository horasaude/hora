import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import type { ResultadoAvaliacao } from '../api/avaliacao.api'
import { useFluxoAvaliacao } from '../hooks/useFluxoAvaliacao'
import { textos } from '../textos'
import { PassoFoto } from './PassoFoto'
import { PassoDados, type ValoresDados } from './Passos'

const t = textos

const avisoDoResultado = (r: ResultadoAvaliacao | undefined, falhou: boolean) => {
  if (r?.erro === 'limite') return t.limite
  if (falhou || (r && !r.ok)) return t.falha
  return null
}

type Rodape = { passo: number; enviando: boolean; aoVoltar: () => void; aoAvancar: () => void }

function RodapeFluxo({ passo, enviando, aoVoltar, aoAvancar }: Rodape) {
  return (
    <div className="flex justify-between gap-3">
      <BotaoBrilho tom="cinza" disabled={enviando} onClick={aoVoltar}>
        {t.voltar}
      </BotaoBrilho>
      <BotaoBrilho tom="escuro" disabled={enviando} onClick={aoAvancar}>
        {enviando ? t.analisando : passo === 2 ? t.enviar : t.continuar}
      </BotaoBrilho>
    </div>
  )
}

type Props = { inicial: ValoresDados; aoFechar: () => void; aoConcluir: () => void }

/** Três passos: dados, foto de frente e foto de lado. */
export function JanelaAvaliacao({ inicial, aoFechar, aoConcluir }: Props) {
  const f = useFluxoAvaliacao(inicial, aoConcluir)
  const enviando = f.enviar.isPending
  const rodape = (
    <RodapeFluxo
      passo={f.passo}
      enviando={enviando}
      aoVoltar={() => (f.passo === 0 ? aoFechar() : f.setPasso(f.passo - 1))}
      aoAvancar={f.avancar}
    />
  )
  return (
    <Janela titulo={`${t.titulo} · ${t.passos[f.passo]}`} aoFechar={aoFechar} rodape={rodape}>
      <div className="mb-4 empty:hidden">
        <AvisoErro
          texto={f.aviso ?? (enviando ? null : avisoDoResultado(f.enviar.data, f.enviar.isError))}
        />
      </div>
      {f.passo === 0 ? (
        <PassoDados valores={f.valores} mudar={f.setValores} />
      ) : (
        <PassoFoto
          key={f.passo}
          lado={f.passo === 2}
          arquivo={f.fotos[f.passo - 1] ?? null}
          aoEscolher={f.escolherFoto}
          aoTirar={f.tirada}
          abrirCamera={f.passo === 2 && f.seguida}
        />
      )}
      {enviando && (
        <p role="status" className="mt-4 text-sm text-suave">
          {t.analisando}
        </p>
      )}
      <p className="mt-4 text-[13px] text-suave">{t.privado}</p>
    </Janela>
  )
}
