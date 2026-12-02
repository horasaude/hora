import { textos } from '../textos'

const t = textos.termo

/** Texto do termo de responsabilidade e a caixa de aceite. */
export function Termo({ aceito, aoMudar }: { aceito: boolean; aoMudar: (v: boolean) => void }) {
  return (
    <>
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight text-verde-escuro">
        {t.titulo}
      </h1>
      <p className="text-base text-tinta">{t.intro}</p>
      <ul className="flex max-h-[45dvh] list-disc flex-col gap-2 overflow-y-auto rounded-[22px] bg-white p-4 pl-8 text-[15px] leading-relaxed text-tinta shadow-cartao">
        {t.itens.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <label className="flex items-start gap-3 rounded-[22px] bg-white p-4 text-sm text-tinta shadow-cartao has-checked:ring-2 has-checked:ring-verde-vivo/45">
        <input
          type="checkbox"
          checked={aceito}
          onChange={(e) => aoMudar(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-ora"
        />
        {t.aceite}
      </label>
    </>
  )
}
