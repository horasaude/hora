import { useState } from 'react'
import { AvisoErro, BotaoBrilho, Janela } from '@/components/ui'
import { Estado } from '../../components/Estado'
import { ligarHabito, salvarHabito, type HabitoPainel } from '../api/balanco.api'
import { useAcaoPontos, useHabitosPainel } from '../hooks/usePontos'
import { tbp } from '../textosBalanco'
import { Interruptor } from './Interruptor'

type Editando = { id?: string; nome: string }

function JanelaHabito({
  h,
  ordem,
  aoFechar,
}: {
  h: Editando
  ordem: number
  aoFechar: () => void
}) {
  const [nome, setNome] = useState(h.nome)
  const salvar = useAcaoPontos(salvarHabito)
  const valido = nome.trim().length >= 3 && nome.trim().length <= 80
  return (
    <Janela
      titulo={h.id ? tbp.editar : tbp.novo}
      aoFechar={aoFechar}
      rodape={
        <>
          <BotaoBrilho tom="cinza" onClick={aoFechar}>
            {tbp.cancelar}
          </BotaoBrilho>
          <BotaoBrilho
            tom="verde"
            disabled={!valido || salvar.isPending}
            onClick={() => salvar.mutate({ id: h.id, nome, ordem }, { onSuccess: aoFechar })}
          >
            {tbp.salvar}
          </BotaoBrilho>
        </>
      }
    >
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">{tbp.nome}</span>
        <input
          className="min-h-10 rounded-xl border border-linha px-3"
          maxLength={80}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </label>
      <AvisoErro texto={salvar.isError ? tbp.erro : !valido && nome ? tbp.curto : null} />
    </Janela>
  )
}

function Linha({ h, editar }: { h: HabitoPainel; editar: () => void }) {
  const ligar = useAcaoPontos(ligarHabito)
  return (
    <li className="flex items-center gap-3 border-b border-linha px-4 py-3 last:border-0">
      <button
        type="button"
        onClick={editar}
        className="flex-1 text-left text-[15px] text-tinta hover:underline"
      >
        {h.nome}
      </button>
      <Interruptor
        ligado={h.ativo}
        rotulo={tbp.ativo(h.nome)}
        ocupado={ligar.isPending}
        aoMudar={() => ligar.mutate({ id: h.id, ativo: !h.ativo })}
      />
    </li>
  )
}

/** Hábitos do balanço do dia: criar, renomear e ligar ou desligar. */
export function AbaBalanco() {
  const lista = useHabitosPainel()
  const [editando, setEditando] = useState<Editando | null>(null)
  if (lista.isPending) return <Estado tipo="carregando" />
  if (lista.isError) return <Estado tipo="erro" tentar={() => lista.refetch()} />
  const ordem = Math.max(0, ...lista.data.map((h) => h.ordem)) + 1
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-suave">{tbp.ajuda}</p>
        <BotaoBrilho tom="dourado" onClick={() => setEditando({ nome: '' })}>
          {tbp.novo}
        </BotaoBrilho>
      </div>
      {lista.data.length === 0 ? (
        <Estado tipo="vazio" texto={tbp.vazio} />
      ) : (
        <ul className="rounded-[18px] border border-[#ECEFED] bg-white shadow-painel">
          {lista.data.map((h) => (
            <Linha key={h.id} h={h} editar={() => setEditando({ id: h.id, nome: h.nome })} />
          ))}
        </ul>
      )}
      {editando && <JanelaHabito h={editando} ordem={ordem} aoFechar={() => setEditando(null)} />}
    </div>
  )
}
