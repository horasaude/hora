import type { Analise } from '@/domain/analiseCorporal'
import type { Composicao } from '@/domain/composicao'
import { analise as t } from '../../../textosAnalise'

const br = (n: number, casas = 1) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

/** Tabela da composição: para que serve, o que é e o valor com a faixa normal entre parênteses. */
export function TabelaComposicao({ a }: { a: Analise }) {
  return (
    <div>
      <p className="mb-[4px] text-[13px] text-tinta">{t.composicao}</p>
      {t.linhas.map((l) => {
        const c = a[l.chave as 'agua' | 'proteina' | 'minerais' | 'gordura' | 'peso']
        return (
          <div key={l.chave} className="flex border-b border-[#e3e7e5] bg-[#f1f3f2] text-[10.5px]">
            <p className="flex-1 px-[6px] py-[7px]">{l.para}</p>
            <p className="w-[150px] px-[6px] py-[7px] text-right">{l.rotulo}</p>
            <p className="w-[120px] bg-white px-[6px] py-[7px] text-right">
              {br(c.valor)} ({br(c.faixa.min)}~{br(c.faixa.max)})
            </p>
          </div>
        )
      })}
    </div>
  )
}

function Bloco({ titulo, linhas }: { titulo: string; linhas: [string, string][] }) {
  return (
    <div>
      <p className="mb-[4px] border-b border-[#c9cfcc] pb-[3px] text-[12px] text-tinta">{titulo}</p>
      {linhas.map(([r, v]) => (
        <p key={r} className="flex justify-between py-[3px] text-[10px]">
          <span>{r}</span>
          <span>{v}</span>
        </p>
      ))}
    </div>
  )
}

/** Coluna da direita: nota, controle de peso, dados adicionais e como ler. */
export function ColunaDireita({ a, c }: { a: Analise; c: Composicao }) {
  const sinal = (n: number) => `${n > 0 ? '+' : ''}${br(n, 2)}kg`
  return (
    <div className="flex flex-col gap-[14px]">
      <div>
        <p className="border-b border-[#c9cfcc] pb-[3px] text-[12px] text-tinta">{t.nota}</p>
        <p className="py-[6px] text-center text-[34px] font-bold text-verde-escuro">
          {c.nota}
          <span className="text-[13px] font-normal text-tinta">/100 pontos</span>
        </p>
        <p className="text-[8.5px] text-suave">{t.notaAjuda}</p>
      </div>
      <Bloco
        titulo={t.controle}
        linhas={[
          [t.pesoIdeal, `${br(a.controle.pesoIdeal, 2)}kg`],
          [t.controlePeso, sinal(a.controle.peso)],
          [t.controleGordura, sinal(a.controle.gordura)],
          [t.controleMusculo, sinal(a.controle.musculo)],
        ]}
      />
      <Bloco
        titulo={t.adicionais}
        linhas={[
          [t.gasto, `${c.gastoRepouso}kcal`],
          [t.rcq, `${br(c.cinturaQuadril.valor, 2)} (0,75~0,85)`],
          [t.rce, `${br(c.cinturaEstatura.valor, 2)} (< 0,50)`],
          [t.grau, `${a.grauObesidade}% (90~110)`],
        ]}
      />
      <div>
        <p className="mb-[4px] border-b border-[#c9cfcc] pb-[3px] text-[12px] text-tinta">
          {t.interpretacao}
        </p>
        {t.leitura.map(([titulo, texto]) => (
          <p key={titulo} className="mb-[5px] text-[9px] leading-snug">
            <span className="block">{titulo}:</span>
            {texto}
          </p>
        ))}
      </div>
    </div>
  )
}
