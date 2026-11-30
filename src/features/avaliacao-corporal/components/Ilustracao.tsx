export type Desenho = 'roupa' | 'celular' | 'frente' | 'lado'

/** Foto de exemplo do passo (geradas para o ORA, em public/img/avaliacao). */
const foto = (nome: string) => `/img/avaliacao/${nome}.webp`

function Quadro({ desenho, certo, rotulo }: { desenho: Desenho; certo: boolean; rotulo: string }) {
  return (
    <figure
      className={`relative flex flex-1 flex-col overflow-hidden rounded-2xl border-2 bg-white ${certo ? 'border-verde-vivo' : 'border-terracota'}`}
    >
      <img
        src={foto(`${desenho}-${certo ? 'certo' : 'errado'}`)}
        alt={rotulo}
        className="aspect-[3/4] w-full object-cover"
        loading="lazy"
      />
      <span
        aria-hidden
        className={`absolute top-2 left-2 flex h-7 w-7 items-center justify-center rounded-full text-[15px] font-bold text-white ${certo ? 'bg-verde-vivo' : 'bg-terracota'}`}
      >
        {certo ? '✓' : '✕'}
      </span>
      <figcaption
        className={`px-2 py-2 text-center text-[13px] font-bold ${certo ? 'text-verde-escuro' : 'text-terracota-escuro'}`}
      >
        {rotulo}
      </figcaption>
    </figure>
  )
}

/** Duas fotos lado a lado: o jeito errado (borda coral) e o certo (borda verde). */
export function Ilustracao({ desenho, rotulos }: { desenho: Desenho; rotulos: [string, string] }) {
  return (
    <div className="flex gap-3">
      <Quadro desenho={desenho} certo={false} rotulo={rotulos[0]} />
      <Quadro desenho={desenho} certo rotulo={rotulos[1]} />
    </div>
  )
}

/** Foto única do passo, como a dos acessórios. */
export function FotoPasso({ nome, alt }: { nome: string; alt: string }) {
  return (
    <img
      src={foto(nome)}
      alt={alt}
      className="mx-auto aspect-[3/4] w-full max-w-[260px] rounded-2xl border-2 border-terracota object-cover"
      loading="lazy"
    />
  )
}
