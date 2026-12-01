import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { AvisoErro, BotaoBrilho, Campo, Janela, RodapeSalvar } from '@/components/ui'
import { limparLinkGrupo } from '@/domain/grupoWhatsApp'
import { buscarLinkGrupo, salvarLinkGrupo } from '../api/grupo.api'
import { CartaoDetalhe, Dados } from '../components/CartaoDetalhe'
import { Estado } from '../components/Estado'
import { textos } from '../textos'
import { t } from './textos'

const chave = ['grupo-whatsapp']

function Editar({ atual, aoFechar }: { atual: string | null; aoFechar: () => void }) {
  const [texto, setTexto] = useState(atual ?? '')
  const [erro, setErro] = useState<string | null>(null)
  const cliente = useQueryClient()
  const salvar = useMutation({
    mutationFn: salvarLinkGrupo,
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: chave })
      aoFechar()
    },
    onError: () => setErro(textos.erroSalvar),
  })
  const enviar = () => {
    const link = texto.trim() ? limparLinkGrupo(texto) : null
    if (texto.trim() && !link) return setErro(t.grupo.invalido)
    salvar.mutate(link)
  }
  return (
    <Janela
      titulo={t.grupo.titulo}
      aoFechar={aoFechar}
      rodape={
        <RodapeSalvar
          aoCancelar={aoFechar}
          aoSalvar={enviar}
          salvando={salvar.isPending}
          textos={textos}
        />
      }
    >
      <Campo
        rotulo={t.grupo.campo}
        name="link"
        inputMode="url"
        placeholder="https://chat.whatsapp.com/..."
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <AvisoErro texto={erro} />
    </Janela>
  )
}

/** Comunidade: o link do grupo do WhatsApp que aparece para as alunas em Lives e Fórum. */
export function GrupoConfig() {
  const grupo = useQuery({ queryKey: chave, queryFn: buscarLinkGrupo })
  const [editando, setEditando] = useState(false)
  if (grupo.isPending) return <Estado tipo="carregando" />
  if (grupo.isError) return <Estado tipo="erro" tentar={() => grupo.refetch()} />
  return (
    <CartaoDetalhe titulo={t.grupo.titulo}>
      <Dados itens={[[t.grupo.campo, grupo.data ?? t.grupo.vazio]]} />
      <BotaoBrilho className="self-start" onClick={() => setEditando(true)}>
        {textos.editar}
      </BotaoBrilho>
      {editando && <Editar atual={grupo.data} aoFechar={() => setEditando(false)} />}
    </CartaoDetalhe>
  )
}
