import type { SyntheticEvent } from 'react'

/** Foto que não carregou some, para não aparecer o ícone de imagem quebrada. */
export const esconder = (e: SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.visibility = 'hidden'
}
