import { useId, useState } from 'react'
import { AvisoErro, BotaoBrilho, EscolherFoto, Janela, RodapeSalvar } from '@/components/ui'
import { usePublicarConquista } from '../hooks/useMural'
import { ehTipo, TIPOS, textos as t, type TipoConquista } from '../textos'

const campo =
  'min-h-11 w-full rounded-2xl border border-linha bg-white px-4 py-2.5 text-[15px] focus:border-ora focus:outline-none'

function CampoTipo({
  id,
  tipo,
  setTipo,
}: {
  id: string
  tipo: TipoConquista
  setTipo: (v: TipoConquista) => void
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5 text-sm font-bold text-tinta">
      {t.campoTipo}
      <select
        id={id}
        value={tipo}
        onChange={(e) => ehTipo(e.target.value) && setTipo(e.target.value)}
        className={campo}
      >
        {Object.entries(TIPOS).map(([v, n]) => (
          <option key={v} value={v}>
            {n}
          </option>
        ))}
      </select>
    </label>
  )
}

function Formulario({ aoFechar }: { aoFechar: () => void }) {
  const ids = { tipo: useId(), texto: useId() }
  const [tipo, setTipo] = useState<TipoConquista>('meta')
  const [texto, setTexto] = useState('')
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const publicar = usePublicarConquista()
  const salvar = () => {
    if (texto.trim().length < 3) return setAviso(t.faltaTexto)
    setAviso(null)
    publicar.mutate({ tipo, texto: texto.trim(), arquivo }, { onSuccess: aoFechar })
  }
  const erro = publicar.error?.message.includes('3 conquistas') ? t.limite : t.erro
  return (
    <Janela
      titulo={t.janela}
      aoFechar={aoFechar}
      rodape={
        <RodapeSalvar
          aoCancelar={aoFechar}
          aoSalvar={salvar}
          salvando={publicar.isPending}
          textos={{ cancelar: t.cancelar, salvar: t.salvar, salvando: t.salvando }}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <CampoTipo id={ids.tipo} tipo={tipo} setTipo={setTipo} />
        <label htmlFor={ids.texto} className="flex flex-col gap-1.5 text-sm font-bold text-tinta">
          {t.campoTexto}
          <textarea
            id={ids.texto}
            rows={4}
            maxLength={500}
            value={texto}
            placeholder={t.exemplo}
            onChange={(e) => setTexto(e.target.value)}
            className={`${campo} font-normal`}
          />
        </label>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-tinta">{t.foto}</span>
          <EscolherFoto
            rotulo={arquivo ? t.trocarFoto : t.escolherFoto}
            escolhida={Boolean(arquivo)}
            aoEscolher={setArquivo}
          />
        </div>
        <AvisoErro texto={aviso ?? (publicar.isError ? erro : null)} />
      </div>
    </Janela>
  )
}

/** Botão do topo do mural que abre a janela para contar uma conquista. */
export function PublicarConquista() {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <BotaoBrilho tom="dourado" onClick={() => setAberta(true)}>
        {t.publicar}
      </BotaoBrilho>
      {aberta && <Formulario aoFechar={() => setAberta(false)} />}
    </>
  )
}
