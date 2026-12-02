import { useState } from 'react'
import { ErroCarregar } from '@/components/ui'
import { storiesRestantes } from '@/domain/stories'
import { diaEmBrasilia } from '@/lib/datas'
import { useStories } from '../hooks/useStories'
import { textos } from '../textos'
import { Bolinha } from './Bolinha'
import { PostarStory } from './PostarStory'
import { VerStories } from './VerStories'

/** Fila de bolinhas no topo do Início: postar o seu e ver os da comunidade (24 h). */
export function BarraStories() {
  const q = useStories()
  const [aberto, setAberto] = useState<number | null>(null)
  const [postando, setPostando] = useState(false)
  const [hoje] = useState(() => diaEmBrasilia(new Date()))
  if (q.isError)
    return <ErroCarregar texto={textos.erro} tentar={textos.tentar} aoTentar={() => q.refetch()} />
  const minhasHoje = (q.data ?? []).filter(
    (s) => s.minha && diaEmBrasilia(new Date(s.criadoEm)) === hoje,
  ).length
  const restantes = storiesRestantes(minhasHoje)
  return (
    <section aria-label={textos.titulo} className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
      <Bolinha
        rotulo={textos.seu}
        letra="+"
        destaque={restantes > 0}
        aoClicar={() => setPostando(true)}
        dica={restantes > 0 ? textos.restantes(restantes) : textos.limite}
      />
      {q.grupos.map((g, i) => (
        <Bolinha
          key={g.perfilId}
          rotulo={g.minha ? textos.seu : g.autor}
          letra={g.autor.slice(0, 1).toUpperCase()}
          foto={g.stories.at(-1)?.foto ?? null}
          novo={g.novo}
          aoClicar={() => setAberto(i)}
        />
      ))}
      {postando && <PostarStory restantes={restantes} aoFechar={() => setPostando(false)} />}
      {aberto !== null && (
        <VerStories grupos={q.grupos} inicio={aberto} aoFechar={() => setAberto(null)} />
      )}
    </section>
  )
}
