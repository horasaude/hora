import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { BotaoBrilho, Carregando, ErroCarregar, Vazio } from '@/components/ui'
import { useMeuPerfil } from '@/features/auth'
import type { Avaliacao } from '../api/avaliacao.api'
import { HistoricoAvaliacoes } from '../components/HistoricoAvaliacoes'
import { JanelaAvaliacao } from '../components/JanelaAvaliacao'
import { Laudo } from '../components/Laudo'
import { useAvaliacoes } from '../hooks/useAvaliacoes'
import { textos } from '../textos'

const inicialDe = (a?: Avaliacao) => ({
  peso: '',
  altura_cm: a ? String(Math.round(a.altura_cm)) : '',
  idade: a ? String(a.idade) : '',
})

/** Perfil > Avaliação corporal: último laudo, a evolução e o botão de fazer outra. */
export function AvaliacaoCorporalPage() {
  const avaliacoes = useAvaliacoes()
  const [abrir, setAbrir] = useState(false)
  const [aberta, setAberta] = useState<string | null>(null)
  const lista = avaliacoes.data ?? []
  const indice = Math.max(
    0,
    lista.findIndex((a) => a.id === aberta),
  )
  const atual = lista[indice]
  const perfil = useMeuPerfil().data
  if (perfil && !perfil.desenvolvedora) return <Navigate to="/app/perfil" replace />
  return (
    <section className="flex flex-col gap-5 lg:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-bold text-verde-escuro">{textos.titulo}</h1>
        {lista.length > 0 && (
          <BotaoBrilho tom="escuro" onClick={() => setAbrir(true)}>
            {textos.refazerMes}
          </BotaoBrilho>
        )}
      </div>
      {avaliacoes.isPending ? (
        <Carregando texto={textos.carregando} blocos={2} />
      ) : avaliacoes.isError ? (
        <ErroCarregar
          texto={textos.erro}
          tentar={textos.tentar}
          aoTentar={() => avaliacoes.refetch()}
        />
      ) : !atual ? (
        <Vazio>
          <p className="mb-4">{textos.vazio}</p>
          <BotaoBrilho tom="escuro" onClick={() => setAbrir(true)}>
            {textos.nova}
          </BotaoBrilho>
        </Vazio>
      ) : (
        <>
          <Laudo atual={atual} anterior={lista[indice + 1]} />
          {lista.length > 1 && (
            <HistoricoAvaliacoes avaliacoes={lista} aberta={atual.id} aoAbrir={setAberta} />
          )}
        </>
      )}
      {abrir && (
        <JanelaAvaliacao
          inicial={inicialDe(lista[0])}
          aoFechar={() => setAbrir(false)}
          aoConcluir={() => {
            setAberta(null)
            setAbrir(false)
          }}
        />
      )}
    </section>
  )
}
