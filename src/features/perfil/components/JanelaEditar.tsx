import { useId, useState } from 'react'
import { AvisoErro, EscolherFoto, Janela, RodapeSalvar } from '@/components/ui'
import { apelidoEmUso } from '@/domain/apelido'
import { useSalvarPerfil } from '../hooks/usePerfil'
import { esquemaApelido } from '../schemas/perfil.schema'
import { textos } from '../textos'
import { Avatar } from './Topo'

const t = textos.config

/** Erro ao salvar: apelido já usado por outra aluna ou falha geral. */
const mensagemDoErro = (houve: boolean, erro: unknown) =>
  houve ? (apelidoEmUso(erro) ? textos.apelidoEmUso : textos.erroSalvar) : null

type Props = {
  nome: string
  apelido: string
  bio: string
  avatar: string | null
  aoFechar: () => void
}

function Campo(p: {
  id: string
  rotulo: string
  valor: string
  max: number
  dica?: string
  largo?: boolean
  aoMudar: (v: string) => void
}) {
  return (
    <div className={`flex flex-col gap-1 text-sm ${p.largo ? 'sm:col-span-2' : ''}`}>
      <label htmlFor={p.id} className="font-bold">
        {p.rotulo}
      </label>
      <input
        id={p.id}
        value={p.valor}
        maxLength={p.max}
        placeholder={p.dica}
        onChange={(e) => p.aoMudar(e.target.value)}
        className="min-h-11 rounded-xl border border-linha bg-white px-4 focus:border-ora focus:outline-none"
      />
    </div>
  )
}

/** Editar apelido, bio (a turma vê ao tocar no nome) e foto de perfil (foto comprimida; aparece no pódio do ranking para quem tem acesso). */
export function JanelaEditar({ nome, apelido, bio, avatar, aoFechar }: Props) {
  const id = useId()
  const salvar = useSalvarPerfil()
  const [valor, setValor] = useState(apelido)
  const [textoBio, setTextoBio] = useState(bio)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const enviar = () => {
    const r = esquemaApelido.safeParse(valor)
    if (!r.success) return setAviso(r.error.issues[0]?.message ?? textos.erroSalvar)
    setAviso(null)
    salvar.mutate({ apelido: r.data, bio: textoBio, arquivo }, { onSuccess: aoFechar })
  }
  return (
    <Janela
      titulo={t.janela}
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
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id={`${id}-apelido`} rotulo={t.apelido} valor={valor} max={20} aoMudar={setValor} />
        <div className="flex items-center gap-3 text-sm">
          <Avatar nome={nome} caminho={avatar} tamanho="size-14" />
          <div className="flex flex-col gap-1">
            <span className="font-bold">{t.foto}</span>
            <EscolherFoto
              rotulo={arquivo ? t.trocarFoto : t.escolherFoto}
              escolhida={Boolean(arquivo)}
              aoEscolher={setArquivo}
              camera={false}
              tom="cinza"
            />
            {arquivo && <span className="text-[13px] text-suave">{arquivo.name}</span>}
          </div>
        </div>
        <Campo
          id={`${id}-bio`}
          rotulo={t.bio}
          valor={textoBio}
          max={120}
          dica={t.bioDica}
          largo
          aoMudar={setTextoBio}
        />
      </div>
      <AvisoErro texto={aviso ?? mensagemDoErro(salvar.isError, salvar.error)} />
    </Janela>
  )
}
