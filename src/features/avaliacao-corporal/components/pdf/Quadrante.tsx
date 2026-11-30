import { REGUAS } from '@/domain/reguas'
import { pdf } from '../../textosPdf'
import { fmt } from '../formato'

const R_IMG = REGUAS.indiceMassaGorda
const R_IMM = REGUAS.indiceMassaMagra

/** Em que terço do eixo o valor cai: 0 baixo, 1 no meio, 2 alto. */
const terco = (valor: number, cortes: number[]) => {
  const i = cortes.findIndex((c) => valor < c)
  return i === -1 ? 2 : i
}

/** Grade 3 x 3 com massa gorda (horizontal) e massa magra (vertical) e o ponto da aluna. */
export function Quadrante({ img, imm }: { img: number; imm: number }) {
  const coluna = terco(img, [3.4, R_IMG.cortes[0] ?? 6.5])
  const linha = terco(imm, R_IMM.cortes)
  return (
    <div className="flex items-stretch gap-[3mm]">
      <p className="w-[5mm] text-center text-[10px] [writing-mode:vertical-rl] rotate-180">
        {pdf.eixoY}
      </p>
      <div className="flex-1">
        <div className="grid grid-cols-3 grid-rows-3 border-l border-b border-[#94a3b8]">
          {[2, 1, 0].flatMap((l) =>
            [0, 1, 2].map((col) => {
              const aqui = l === linha && col === coluna
              return (
                <div
                  key={`${l}-${col}`}
                  className={`flex h-[12mm] flex-col items-center justify-center border border-dashed border-[#d6dbd9] text-center text-[9px] ${aqui ? 'bg-[#e1ece5] font-bold' : ''}`}
                >
                  <span>Massa magra {pdf.nivel[l]}</span>
                  <span>Massa gorda {pdf.nivel[col]}</span>
                  {aqui && <span className="mt-[1mm] size-[3mm] rounded-full bg-[#1fa86e]" />}
                </div>
              )
            }),
          )}
        </div>
        <p className="mt-[1mm] text-center text-[10px]">
          {pdf.eixoX} · você: {fmt(img)} e {fmt(imm)}
        </p>
      </div>
    </div>
  )
}
