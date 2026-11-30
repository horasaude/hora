import type { Composicao, Indicador } from '@/domain/composicao'
import { REGUAS } from '@/domain/reguas'
import type { Avaliacao } from '../../api/avaliacao.api'
import { textos } from '../../textos'
import { pdf } from '../../textosPdf'
import { Cabecalho } from './Cabecalho'
import { FiguraMedidas } from './FiguraMedidas'
import { Cartao, Folha, LinhaRegua } from './PartesPdf'

const COR = { adequado: '#8fd19e', atencao: '#f3d48a', risco: '#f4a38b' }

function Selo({ rotulo, i }: { rotulo: string; i: Indicador }) {
  return (
    <div className="flex flex-col items-center gap-[1.5mm] text-center">
      <p className="text-[11px] font-bold">{rotulo}</p>
      <span
        className="rounded-[6px] px-[3mm] py-[1.5mm] text-[12px] font-bold"
        style={{ background: COR[i.faixa] }}
      >
        {textos.faixa[i.faixa]}
      </span>
    </div>
  )
}

/** Selos de cada indicador e a nota ORA. */
function ResumoENota({ c }: { c: Composicao }) {
  const ti = textos.indicadores
  return (
    <>
      <Cartao titulo={pdf.resumo}>
        <div className="grid grid-cols-3 gap-[4mm]">
          <Selo rotulo={ti.gordura} i={c.gordura} />
          <Selo rotulo={ti.indiceMassaGorda} i={c.indiceMassaGorda} />
          <Selo rotulo={ti.indiceMassaMagra} i={c.indiceMassaMagra} />
          <Selo rotulo={ti.cinturaEstatura} i={c.cinturaEstatura} />
          <Selo rotulo={ti.cinturaQuadril} i={c.cinturaQuadril} />
          <Selo rotulo={ti.conicidade} i={c.conicidade} />
        </div>
      </Cartao>
      <Cartao>
        <div className="flex items-center gap-[6mm]">
          <p className="text-[14px] font-bold text-verde-escuro">{pdf.nota}</p>
          <span className="rounded-[8px] bg-verde-escuro px-[5mm] py-[2mm] text-[20px] font-bold text-[#8fd19e]">
            {c.nota}/100
          </span>
          <p className="text-[10px] text-suave">{pdf.notaAjuda}</p>
        </div>
      </Cartao>
    </>
  )
}

/** Folha 2: o corpo com as medidas, cintura e razões, o resumo e a nota. */
export function PaginaMedidas({ nome, a, c }: { nome: string; a: Avaliacao; c: Composicao }) {
  return (
    <Folha>
      <Cabecalho nome={nome} a={a} />
      <div className="grid grid-cols-[100mm_1fr] gap-[4mm]">
        <Cartao>
          <FiguraMedidas a={a} />
        </Cartao>
        <Cartao>
          <div className="flex flex-col gap-[5mm]">
            <LinhaRegua
              titulo={pdf.cintura}
              valor={a.cintura}
              unidade=" cm"
              regua={REGUAS.cintura}
            />
            <LinhaRegua
              titulo={pdf.cinturaEstatura}
              valor={c.cinturaEstatura.valor}
              casas={2}
              regua={REGUAS.cinturaEstatura}
            />
            <LinhaRegua
              titulo={pdf.cinturaQuadril}
              valor={c.cinturaQuadril.valor}
              casas={2}
              regua={REGUAS.cinturaQuadril}
            />
            <p className="text-[10px] text-suave">{pdf.perimetrosAjuda}</p>
          </div>
        </Cartao>
      </div>
      <Cartao>
        <LinhaRegua
          titulo={pdf.conicidade}
          valor={c.conicidade.valor}
          casas={2}
          regua={REGUAS.conicidade}
        />
        <p className="mt-[2mm] text-[10px] text-suave">{pdf.conicidadeAjuda}</p>
      </Cartao>
      <ResumoENota c={c} />
    </Folha>
  )
}
