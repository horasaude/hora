import { useEffect, useRef, useState } from 'react'
import { formatarPreco } from '@/lib/moeda'
import { Cabeca } from './Moldura'

type Props = { primeiro: number; mensal: number; aoRevelar: () => void }

/** Cartão para raspar com o dedo; depois de uns riscos revela o 1º mês com desconto. */
export function Raspadinha({ primeiro, mensal, aoRevelar }: Props) {
  const tela = useRef<HTMLCanvasElement>(null)
  const riscos = useRef(0)
  const [revelada, setRevelada] = useState(false)

  useEffect(() => {
    const c = tela.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    c.width = c.offsetWidth
    c.height = c.offsetHeight
    ctx.fillStyle = '#1fa86e'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = '#04140d'
    ctx.font = 'bold 18px Montserrat, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('RASPE AQUI', c.width / 2, c.height / 2 + 6)
  }, [])

  function raspar(e: React.PointerEvent<HTMLCanvasElement>) {
    if (revelada || e.buttons === 0) return
    const c = e.currentTarget
    const ctx = c.getContext('2d')
    if (!ctx) return
    const r = c.getBoundingClientRect()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(e.clientX - r.left, e.clientY - r.top, 26, 0, Math.PI * 2)
    ctx.fill()
    riscos.current += 1
    if (riscos.current > 35) {
      setRevelada(true)
      aoRevelar()
    }
  }

  return (
    <div>
      <Cabeca titulo="Raspe para revelar o seu presente" sub="Para você começar com o pé direito" />
      <div className="relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-3xl border-2 border-verde-vivo bg-[#161c19]">
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <div>
            <p className="text-sm text-white/60">Seu 1º mês sai por</p>
            <p className="mt-1 text-5xl font-bold text-verde-vivo">{formatarPreco(primeiro)}</p>
            <p className="mt-2 text-sm text-white/60">depois {formatarPreco(mensal)} por mês</p>
          </div>
        </div>
        <canvas
          ref={tela}
          onPointerMove={raspar}
          onPointerDown={raspar}
          className={`absolute inset-0 size-full touch-none transition-opacity duration-500 ${revelada ? 'opacity-0' : ''}`}
          aria-label="Raspadinha"
        />
      </div>
      {!revelada && (
        <p className="mt-4 text-center text-xs text-white/45">Passe o dedo sobre o cartão</p>
      )}
    </div>
  )
}
