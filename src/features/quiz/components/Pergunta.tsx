import { useState } from 'react'
import { resolver, type Passo, type Respostas } from '../tipos'
import { textos } from '../textos'
import { erroDoCampo, erroNumero, numeroDe } from '../validacao'
import { CampoData, CampoNumero, CampoTexto } from './Entradas'
import { BotaoQuiz, Cabeca } from './Moldura'
import { Opcoes } from './Opcoes'
import { Regioes } from './Regioes'

type PassoPergunta = Exclude<Passo, { tipo: 'info' } | { tipo: 'tela' }>

type Props = {
  passo: PassoPergunta
  respostas: Respostas
  responder: (id: string, v: Respostas[string]) => void
  avancar: () => void
}

/** Botão fixo no rodapé, para as perguntas que não seguem sozinhas. */
export function RodapeBotao({
  rotulo,
  ...b
}: {
  rotulo: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0b100e] via-[#0b100e] to-transparent px-5 pt-8 pb-6">
      <div className="mx-auto max-w-xl">
        <BotaoQuiz {...b}>{rotulo}</BotaoQuiz>
      </div>
    </div>
  )
}

type Escolhas = Props & { lista: string[] }

/** Opções de escolha: única (segue sozinha), várias ou as regiões na bonequinha. */
function Escolhas({ passo, respostas, responder, avancar, lista }: Escolhas) {
  const salvo = respostas[passo.id]
  if (passo.tipo === 'unica')
    return (
      <Opcoes
        opcoes={typeof passo.opcoes === 'function' ? passo.opcoes(respostas) : passo.opcoes}
        valor={typeof salvo === 'string' ? salvo : undefined}
        fotos={passo.fotos}
        aoEscolher={(id) => {
          responder(passo.id, id)
          window.setTimeout(avancar, 220)
        }}
      />
    )
  if (passo.tipo === 'regioes')
    return <Regioes valor={lista} aoMudar={(v) => responder(passo.id, v)} />
  if (passo.tipo !== 'varias') return null
  const alternar = (id: string) => {
    const sem = lista.filter((v) => v !== id && v !== 'nenhum')
    responder(passo.id, id === 'nenhum' ? ['nenhum'] : lista.includes(id) ? sem : [...sem, id])
  }
  return (
    <Opcoes opcoes={passo.opcoes} valor={lista} varias fotos={passo.fotos} aoEscolher={alternar} />
  )
}

/** Campos digitados: número, texto e data, com a conferência antes de seguir. */
function Digitada({ passo, respostas, responder, avancar }: Props) {
  const salvo = respostas[passo.id]
  const [texto, setTexto] = useState(
    salvo === undefined || Array.isArray(salvo) ? '' : String(salvo),
  )
  const [erro, setErro] = useState<string | null>(null)
  const mudar = (v: string) => (setTexto(v), setErro(null))
  function seguir() {
    const e =
      passo.tipo === 'numero'
        ? erroNumero(passo, texto, respostas)
        : passo.tipo === 'campo'
          ? erroDoCampo(passo.campo, texto)
          : null
    if (e) return setErro(e)
    responder(passo.id, passo.tipo === 'numero' ? numeroDe(texto) : texto.trim())
    avancar()
  }
  return (
    <>
      {passo.tipo === 'numero' && (
        <CampoNumero
          id={passo.id}
          valor={texto}
          unidade={passo.unidade}
          dica={passo.dica}
          erro={erro}
          aoMudar={mudar}
        />
      )}
      {passo.tipo === 'campo' && (
        <CampoTexto campo={passo.campo} valor={texto} erro={erro} aoMudar={mudar} />
      )}
      {passo.tipo === 'data' && <CampoData valor={texto} aoMudar={mudar} />}
      <RodapeBotao rotulo={textos.continuar} onClick={seguir} disabled={texto.trim() === ''} />
    </>
  )
}

/** Uma pergunta do quiz: título e a forma de responder. */
export function Pergunta(props: Props) {
  const { passo, respostas } = props
  const salvo = respostas[passo.id]
  const lista = Array.isArray(salvo) ? salvo : []
  const escolha = passo.tipo === 'unica' || passo.tipo === 'varias' || passo.tipo === 'regioes'
  return (
    <>
      <Cabeca titulo={resolver(passo.titulo, respostas)} sub={resolver(passo.sub, respostas)} />
      {escolha ? <Escolhas {...props} lista={lista} /> : <Digitada {...props} />}
      {(passo.tipo === 'varias' || passo.tipo === 'regioes') && (
        <RodapeBotao
          rotulo={textos.proximo}
          onClick={props.avancar}
          disabled={lista.length === 0}
        />
      )}
    </>
  )
}
