import type { Plano } from '../hooks/usePlano'
import { resolver, type Passo, type Respostas } from '../tipos'
import { textos } from '../textos'
import { Pergunta, RodapeBotao } from './Pergunta'
import { TelaCarregando, TelaEquipe, TelaInfo, TelaPerfil, TelaPrevisao } from './Telas'

type Props = {
  passo: Passo
  respostas: Respostas
  plano: Plano
  responder: (id: string, v: Respostas[string]) => void
  avancar: () => void
}

const Rodape = ({ aoClicar }: { aoClicar: () => void }) => (
  <RodapeBotao rotulo={textos.continuar} onClick={aoClicar} />
)

/** Mostra o passo atual: pergunta, texto entre perguntas ou uma das telas de resultado. */
export function TelaPasso({ passo, respostas, plano, responder, avancar }: Props) {
  if (passo.tipo === 'info')
    return (
      <>
        <TelaInfo
          titulo={resolver(passo.titulo, respostas)}
          texto={resolver(passo.texto, respostas)}
          foto={passo.foto}
        />
        <Rodape aoClicar={avancar} />
      </>
    )
  if (passo.tipo === 'tela') {
    if (passo.tela === 'carregando') return <TelaCarregando aoTerminar={avancar} />
    return (
      <>
        {passo.tela === 'equipe' && <TelaEquipe titulo={resolver(passo.titulo, respostas)} />}
        {passo.tela === 'perfil' && <TelaPerfil plano={plano} />}
        {passo.tela === 'previsao' && <TelaPrevisao plano={plano} />}
        <Rodape aoClicar={avancar} />
      </>
    )
  }
  return (
    <Pergunta
      key={passo.id}
      passo={passo}
      respostas={respostas}
      responder={responder}
      avancar={avancar}
    />
  )
}
