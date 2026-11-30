import { esconder } from '../imagem'
import { textos } from '../textos'
import { Opcoes } from './Opcoes'

/** Manchas sobre a foto (posição em % da largura e da altura), por região. */
const MANCHAS: Record<string, Array<[number, number, number, number]>> = {
  barriga: [[50, 46, 18, 9]],
  cintura: [
    [37, 43, 7, 10],
    [63, 43, 7, 10],
  ],
  costas: [
    [27, 33, 7, 14],
    [73, 33, 7, 14],
  ],
  gluteos: [[50, 55, 22, 7]],
  pernas: [
    [42, 72, 8, 18],
    [58, 72, 8, 18],
  ],
}

type Props = { valor: string[]; aoMudar: (v: string[]) => void }

/** A bonequinha: a foto acende as regiões marcadas; a escolha é pela lista ao lado. */
export function Regioes({ valor, aoMudar }: Props) {
  const ligadas = valor.includes('inteiro') ? Object.keys(MANCHAS) : valor
  const alternar = (id: string) => {
    if (id === 'inteiro') return aoMudar(valor.includes('inteiro') ? [] : ['inteiro'])
    const sem = valor.filter((v) => v !== 'inteiro')
    aoMudar(sem.includes(id) ? sem.filter((v) => v !== id) : [...sem, id])
  }
  return (
    <div className="grid grid-cols-[1fr_1.1fr] items-start gap-4">
      <div className="relative overflow-hidden rounded-2xl bg-[#161c19]">
        <img
          src="/quiz/regioes.webp"
          alt=""
          onError={esconder}
          className="aspect-[3/5] w-full object-cover"
        />
        {ligadas.flatMap((id) =>
          (MANCHAS[id] ?? []).map(([x, y, l, a], i) => (
            <span
              key={`${id}${i}`}
              aria-hidden="true"
              className="absolute rounded-full bg-coral/55 blur-md"
              style={{
                left: `${x - l / 2}%`,
                top: `${y - a / 2}%`,
                width: `${l}%`,
                height: `${a}%`,
              }}
            />
          )),
        )}
      </div>
      <Opcoes opcoes={textos.regioes.opcoes} valor={valor} varias aoEscolher={alternar} />
    </div>
  )
}
