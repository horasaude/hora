import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarraProgresso, BotaoBrilho, Carregando, ErroCarregar, LinkBrilho } from '@/components/ui'
import { progressoKg, tempoDoPlano, type MeuPlano } from '@/domain/meuPlano'
import { useMeuPlano } from '../hooks/useMeuPlano'
import { textos } from '../textos'
import { EscolhaObjetivo } from './EscolhaObjetivo'

const t = textos.cartao
const ADIADO = 'ora:objetivo-adiado'

/** Frase do peso: quanto já foi, quanto falta, ou o pedido de avaliação. */
function frasePeso(p: MeuPlano) {
  const kg = progressoKg(p)
  if (!kg || p.pesoAtual === null) return { frase: t.semPeso, pct: null }
  if (kg.sentido === 'manter')
    return { frase: kg.pct === 100 ? t.manterOk : t.manterFora(kg.diferenca), pct: kg.pct }
  const frase =
    kg.sentido === 'perder' ? t.perder(kg.feitos, kg.faltam) : t.ganhar(kg.feitos, kg.faltam)
  return { frase, pct: kg.pct }
}

/** Quanto falta da meta, em %, em número grande; manter não tem distância. */
function FaltaMeta({ p }: { p: MeuPlano }) {
  const kg = progressoKg(p)
  if (!kg || kg.sentido === 'manter') return null
  const falta = 100 - kg.pct
  return (
    <div className="flex items-baseline gap-2 rounded-2xl bg-areia px-4 py-3">
      <span className="text-[34px] leading-none font-bold text-verde-escuro">
        {falta === 0 ? '100%' : `${falta}%`}
      </span>
      <span className="text-sm font-semibold text-tinta">
        {falta === 0 ? t.metaBatida : t.faltaMeta}
      </span>
    </div>
  )
}

/** Sem objetivo: chamada para escolher; a janela abre sozinha uma vez por visita. */
function SemObjetivo() {
  const [aberta, setAberta] = useState(() => sessionStorage.getItem(ADIADO) !== '1')
  const fechar = () => {
    sessionStorage.setItem(ADIADO, '1')
    setAberta(false)
  }
  return (
    <section className="flex flex-col items-start gap-3 rounded-[22px] bg-white p-5 shadow-cartao">
      <h2 className="text-[15px] font-bold text-ora">{t.titulo}</h2>
      <BotaoBrilho onClick={() => setAberta(true)}>{textos.escolha.chamada}</BotaoBrilho>
      {aberta && <EscolhaObjetivo aoFechar={fechar} />}
    </section>
  )
}

/** Plano completo e a trilha do tema do objetivo. */
function LinksPlano({ temaId }: { temaId: string | null }) {
  return (
    <>
      <LinkBrilho tom="dourado" to="/app/meu-plano">
        {t.completo}
      </LinkBrilho>
      {temaId && (
        <LinkBrilho tom="cinza" to={`/app/trilha/tema/${temaId}`}>
          {t.trilha}
        </LinkBrilho>
      )}
    </>
  )
}

/** Meu plano: objetivo, kg feitos e que faltam, mês do plano, trilha e oferta de continuar no fim. */
export function CartaoMeuPlano() {
  const plano = useMeuPlano()
  const [trocando, setTrocando] = useState(false)
  const [agora] = useState(() => new Date())
  if (plano.isPending) return <Carregando texto={t.titulo} blocos={1} />
  if (plano.isError)
    return (
      <ErroCarregar texto={textos.erro} tentar={textos.tentar} aoTentar={() => plano.refetch()} />
    )
  if (!plano.data) return null
  const { plano: p, tema } = plano.data
  if (!p.objetivo) return <SemObjetivo />
  const { frase, pct } = frasePeso(p)
  const tempo = tempoDoPlano(p, agora)
  return (
    <section className="flex flex-col gap-3 rounded-[22px] bg-white p-5 shadow-cartao">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-bold text-ora">{t.titulo}</h2>
        {tempo && <span className="text-xs text-suave">{t.mes(tempo.mes, tempo.meses)}</span>}
      </div>
      <p className="text-lg font-bold text-tinta">{textos.objetivos[p.objetivo]}</p>
      {p.pesoInicial !== null && p.pesoMeta !== null && p.objetivo !== 'manter' && (
        <p className="text-sm text-suave">{t.meta(p.pesoInicial, p.pesoMeta)}</p>
      )}
      <FaltaMeta p={p} />
      {pct === null ? (
        <p className="text-sm text-tinta">{frase}</p>
      ) : (
        <BarraProgresso pct={pct} legenda={frase} />
      )}
      <div className="flex flex-wrap gap-2">
        <LinksPlano temaId={tema?.id ?? null} />
        {pct === null && (
          <LinkBrilho tom="cinza" to="/app/perfil/avaliacao">
            {t.avaliar}
          </LinkBrilho>
        )}
        <BotaoBrilho tom="cinza" onClick={() => setTrocando(true)}>
          {t.trocar}
        </BotaoBrilho>
      </div>
      {tempo?.acabando && (
        <div className="rounded-2xl bg-areia p-4 text-sm text-tinta">
          <strong className="block">{t.fim(tempo.diasParaFim)}</strong>
          <Link to="/" className="mt-1 inline-block font-semibold text-ora underline">
            {t.continuar}
          </Link>
        </div>
      )}
      {trocando && (
        <EscolhaObjetivo
          aoFechar={() => setTrocando(false)}
          inicial={{ objetivo: p.objetivo, peso: p.pesoAtual ?? p.pesoInicial, meta: p.pesoMeta }}
        />
      )}
    </section>
  )
}
