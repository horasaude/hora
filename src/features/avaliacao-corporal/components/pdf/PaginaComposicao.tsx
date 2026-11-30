import type { Composicao } from '@/domain/composicao'
import { REGUAS, reguaGordura } from '@/domain/reguas'
import type { Avaliacao } from '../../api/avaliacao.api'
import { textos } from '../../textos'
import { pdf } from '../../textosPdf'
import { fmt } from '../formato'
import { Cabecalho } from './Cabecalho'
import { Cartao, Folha, LinhaRegua, Rosca } from './PartesPdf'
import { Quadrante } from './Quadrante'

const t = textos.laudo

function Item({ rotulo, valor, ajuda }: { rotulo: string; valor: string; ajuda?: string }) {
  return (
    <div>
      <p className="text-[14px]">
        <b>{rotulo}:</b> {valor}
      </p>
      {ajuda && <p className="text-[10px] text-suave">{ajuda}</p>}
    </div>
  )
}

/** Rosca de gordura e magra, com peso, massas, água e gasto em repouso. */
function AnaliseGlobal({ a, c }: { a: Avaliacao; c: Composicao }) {
  return (
    <Cartao titulo={pdf.global}>
      <div className="flex items-center gap-[8mm]">
        <div className="relative">
          <Rosca gordura={c.gordura.valor} />
          <p className="absolute inset-0 grid place-items-center text-[15px] font-bold">
            {fmt(c.gordura.valor)}%
          </p>
        </div>
        <div className="flex flex-col gap-[2mm]">
          <Item rotulo={t.peso} valor={`${fmt(a.peso)} kg`} />
          <Item
            rotulo={t.massaGorda}
            valor={`${fmt(c.massaGorda)} kg`}
            ajuda={pdf.massaGordaAjuda}
          />
          <Item
            rotulo={t.massaMagra}
            valor={`${fmt(c.massaMagra)} kg`}
            ajuda={pdf.massaMagraAjuda}
          />
          <Item
            rotulo={t.agua}
            valor={`${fmt(c.aguaLitros)} L (${fmt(c.aguaPct)}%)`}
            ajuda={pdf.aguaAjuda}
          />
          <Item
            rotulo={t.gasto}
            valor={`${c.gastoRepouso.toLocaleString('pt-BR')} kcal`}
            ajuda={pdf.gastoAjuda}
          />
        </div>
      </div>
    </Cartao>
  )
}

/** Folha 1: análise global, IMC, % de gordura, índices e o quadrante. */
export function PaginaComposicao({ nome, a, c }: { nome: string; a: Avaliacao; c: Composicao }) {
  return (
    <Folha>
      <Cabecalho nome={nome} a={a} />
      <AnaliseGlobal a={a} c={c} />
      <Cartao>
        <LinhaRegua titulo={pdf.imc} valor={c.imc.valor} unidade=" kg/m²" regua={REGUAS.imc} />
      </Cartao>
      <Cartao>
        <LinhaRegua
          titulo={pdf.gordura}
          valor={c.gordura.valor}
          unidade="%"
          regua={reguaGordura(a.idade)}
        />
        <p className="mt-[2mm] text-[10px] text-suave">{pdf.gorduraAjuda}</p>
      </Cartao>
      <div className="grid grid-cols-2 gap-[4mm]">
        <Cartao>
          <LinhaRegua
            titulo={pdf.imm}
            valor={c.indiceMassaMagra.valor}
            unidade=" kg/m²"
            regua={REGUAS.indiceMassaMagra}
          />
        </Cartao>
        <Cartao>
          <LinhaRegua
            titulo={pdf.img}
            valor={c.indiceMassaGorda.valor}
            unidade=" kg/m²"
            regua={REGUAS.indiceMassaGorda}
          />
        </Cartao>
      </div>
      <Cartao titulo={pdf.quadrante}>
        <Quadrante img={c.indiceMassaGorda.valor} imm={c.indiceMassaMagra.valor} />
      </Cartao>
    </Folha>
  )
}
