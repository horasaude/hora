import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import type { ResultadoAvaliacao } from '../api/avaliacao.api'
import { TOTAL_PASSOS, useFluxoAvaliacao } from '../hooks/useFluxoAvaliacao'
import { textos } from '../textos'
import { Escaneamento } from './Escaneamento'
import { PassoDados, type ValoresDados } from './Passos'
import { TelaEscanear, TelaSom, TelaTutorial } from './TelaTutorial'

const t = textos

const avisoDoResultado = (r: ResultadoAvaliacao | undefined, falhou: boolean) => {
  if (r?.erro === 'limite') return t.limite
  if (falhou || (r && !r.ok)) return t.falha
  return null
}

type Rodape = {
  rotulo: string | null
  enviando: boolean
  aoVoltar: () => void
  aoAvancar: () => void
}

function RodapeFluxo({ rotulo, enviando, aoVoltar, aoAvancar }: Rodape) {
  return (
    <div className="flex justify-between gap-3">
      <BotaoBrilho tom="cinza" disabled={enviando} onClick={aoVoltar}>
        {t.voltar}
      </BotaoBrilho>
      {rotulo && (
        <BotaoBrilho tom="escuro" disabled={enviando} onClick={aoAvancar}>
          {enviando ? t.analisando : rotulo}
        </BotaoBrilho>
      )}
    </div>
  )
}

type Props = { inicial: ValoresDados; aoFechar: () => void; aoConcluir: () => void }

/** Dados, tutorial como no Shaped, teste do som e o escaneamento pela câmera. */
export function JanelaAvaliacao({ inicial, aoFechar, aoConcluir }: Props) {
  const f = useFluxoAvaliacao(inicial, aoConcluir)
  const enviando = f.enviar.isPending
  const temFotos = Boolean(f.fotos[0] && f.fotos[1])
  const rotulo = !f.ultimo ? t.continuar : temFotos || enviando ? t.enviar : null
  const rodape = (
    <RodapeFluxo
      rotulo={rotulo}
      enviando={enviando}
      aoVoltar={() => (f.passo === 0 ? aoFechar() : f.setPasso(f.passo - 1))}
      aoAvancar={f.avancar}
    />
  )
  return (
    <Janela
      titulo={`${t.titulo} · ${t.passo(f.passo + 1, TOTAL_PASSOS)}`}
      aoFechar={aoFechar}
      rodape={rodape}
    >
      <div className="mb-4 empty:hidden">
        <AvisoErro
          texto={f.aviso ?? (enviando ? null : avisoDoResultado(f.enviar.data, f.enviar.isError))}
        />
      </div>
      {f.passo === 0 ? (
        <PassoDados valores={f.valores} mudar={f.setValores} />
      ) : f.ultimo ? (
        <TelaEscanear aoComecar={f.comecar} fotos={f.fotos} aoEscolher={f.escolher} />
      ) : f.passo === TOTAL_PASSOS - 2 ? (
        <TelaSom />
      ) : (
        <TelaTutorial indice={f.passo - 1} />
      )}
      {enviando && (
        <p role="status" className="mt-4 text-sm text-suave">
          {t.analisando}
        </p>
      )}
      <p className="mt-4 text-[13px] text-suave">{t.privado}</p>
      {f.escaneando && (
        <Escaneamento aoConcluir={f.escaneado} aoFechar={() => f.setEscaneando(false)} />
      )}
    </Janela>
  )
}
