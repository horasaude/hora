import { LogoOra } from '@/components/ui'
import type { Avaliacao } from '../../api/avaliacao.api'
import { pdf } from '../../textosPdf'
import { dataBr, fmt } from '../formato'

/** Topo de cada folha: logo da ORA, nome da aluna, idade, altura e data. */
export function Cabecalho({ nome, a }: { nome: string; a: Avaliacao }) {
  return (
    <header className="flex items-center justify-between rounded-[12px] border border-[#e3e7e5] px-[6mm] py-[4mm]">
      <div className="flex items-center gap-[4mm]">
        <LogoOra largura={110} />
        <p className="text-[16px] font-bold text-verde-escuro">{pdf.titulo}</p>
      </div>
      <div className="text-right text-[12px] leading-relaxed">
        <p className="text-[14px] font-bold">{nome}</p>
        <p>{pdf.perfil(a.idade, fmt(a.altura_cm / 100, 2))}</p>
        <p>{pdf.data(dataBr(a.dia))}</p>
      </div>
    </header>
  )
}
