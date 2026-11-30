import { esconder } from '../imagem'
import { useEffect, useState } from 'react'
import { faixaImc } from '@/domain/quiz'
import type { Plano } from '../hooks/usePlano'
import { textos } from '../textos'
import { Cabeca } from './Moldura'

const data = (d: Date) => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })

/** Tela de texto entre as perguntas, com foto quando tiver. */
export function TelaInfo({
  titulo,
  texto,
  foto,
}: {
  titulo: string
  texto: string
  foto?: string
}) {
  return (
    <div>
      <h1 className="font-titulo text-3xl leading-tight text-creme">{titulo}</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-white/70">{texto}</p>
      {foto && (
        <img
          src={foto}
          alt=""
          onError={esconder}
          className="mt-8 aspect-[4/3] w-full rounded-2xl object-cover"
        />
      )}
    </div>
  )
}

/** As três profissionais, com a foto de cada uma. */
export function TelaEquipe({ titulo }: { titulo: string }) {
  const t = textos.equipe
  return (
    <div>
      <Cabeca titulo={titulo} sub={t.texto} />
      <div className="grid grid-cols-3 gap-3">
        {t.pessoas.map((p) => (
          <figure key={p.nome} className="text-center">
            <img
              src={p.foto}
              alt={p.nome}
              className="aspect-[3/4] w-full rounded-2xl object-cover"
            />
            <figcaption className="mt-2 text-sm font-semibold">{p.nome}</figcaption>
            <p className="text-xs text-white/50">{p.cargo}</p>
          </figure>
        ))}
      </div>
    </div>
  )
}

const FAIXAS = { abaixo: 'Abaixo', normal: 'Normal', acima: 'Acima', obesidade: 'Obesidade' }

/** Perfil: IMC na régua e o resumo do que ela respondeu. */
export function TelaPerfil({ plano }: { plano: Plano }) {
  const pos = plano.imc ? Math.min(100, Math.max(0, ((plano.imc - 15) / 25) * 100)) : 0
  const itens = [
    ['Objetivo', plano.rotulo],
    ['Peso hoje', `${plano.peso} kg`],
    ['Meta', plano.sentido === 'manter' ? `manter ${plano.peso} kg` : `${plano.meta} kg`],
  ]
  return (
    <div>
      <Cabeca titulo="Aqui está o seu perfil" />
      {plano.imc && (
        <div className="rounded-2xl bg-[#161c19] p-5">
          <p className="text-sm text-white/60">Índice de massa corporal (IMC)</p>
          <p className="mt-1 text-2xl font-bold">
            {plano.imc.toLocaleString('pt-BR')} · {FAIXAS[faixaImc(plano.imc)]}
          </p>
          <div className="relative mt-4 h-2 rounded-full bg-gradient-to-r from-sky-400 via-verde-vivo to-coral">
            <span
              className="absolute -top-1.5 size-5 -translate-x-1/2 rounded-full border-4 border-[#0b100e] bg-creme"
              style={{ left: `${pos}%` }}
            />
          </div>
        </div>
      )}
      <dl className="mt-3 grid gap-2">
        {itens.map(([k, v]) => (
          <div key={k} className="flex justify-between rounded-2xl bg-[#161c19] px-5 py-4">
            <dt className="text-sm text-white/55">{k}</dt>
            <dd className="text-sm font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Previsão: onde ela chega e quando, com o antes e depois em desenho de barras. */
export function TelaPrevisao({ plano }: { plano: Plano }) {
  const frase =
    plano.sentido === 'manter'
      ? `Vamos segurar os seus ${plano.peso} kg pelos próximos ${plano.meses} meses`
      : `Estimamos que você chegue a ${plano.meta} kg até ${data(plano.fim)}`
  return (
    <div className="text-center">
      <h1 className="font-titulo text-3xl leading-tight">O plano que vai te levar lá</h1>
      <p className="mt-4 text-lg text-white/80">{frase}</p>
      <p className="mx-auto mt-3 inline-block rounded-full bg-verde-vivo/15 px-4 py-1.5 text-sm text-verde-vivo">
        Plano de {plano.meses} meses
      </p>
      <svg viewBox="0 0 300 140" className="mt-8 w-full" aria-hidden="true">
        <path d="M10 30 C 100 40, 160 90, 290 110" fill="none" stroke="#1fa86e" strokeWidth="4" />
        <circle cx="10" cy="30" r="6" fill="#f2643a" />
        <circle cx="290" cy="110" r="7" fill="#1fa86e" />
        <text x="10" y="18" fill="#ffffff99" fontSize="11">
          Hoje
        </text>
        <text x="250" y="132" fill="#ffffff99" fontSize="11">
          Meta
        </text>
      </svg>
      <p className="mt-6 text-xs text-white/35">
        Estimativa pelas suas respostas. O resultado de cada pessoa varia.
      </p>
    </div>
  )
}

/** Carregando de verdade: sobe até 100% em uns 5 segundos e segue sozinho. */
export function TelaCarregando({ aoTerminar }: { aoTerminar: () => void }) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setP((v) => Math.min(100, v + 2)), 100)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (p >= 100) aoTerminar()
  }, [p, aoTerminar])
  const passo = textos.carregando.passos[Math.min(2, Math.floor(p / 34))]
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <p className="text-6xl font-bold text-verde-vivo">{p}%</p>
      <p className="mt-4 text-white/70">{passo}</p>
      <p className="mt-10 max-w-xs text-sm text-white/45">{textos.carregando.prova}</p>
    </div>
  )
}
