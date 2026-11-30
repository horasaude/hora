// Fala as orientações em voz alta (voz do próprio aparelho), para quem está longe do celular.

let ultima = ''
let quando = 0

/** No iPhone a voz só funciona depois de um toque: chame no clique que abre a câmera. */
export function destravarVoz() {
  if (typeof speechSynthesis === 'undefined') return
  speechSynthesis.speak(new SpeechSynthesisUtterance(''))
}

/** Fala o texto, sem repetir a mesma frase seguida em menos de 4 segundos. */
export function falar(texto: string) {
  if (typeof speechSynthesis === 'undefined') return
  const agora = Date.now()
  if (texto === ultima && agora - quando < 4000) return
  ultima = texto
  quando = agora
  speechSynthesis.cancel()
  const frase = new SpeechSynthesisUtterance(texto)
  frase.lang = 'pt-BR'
  speechSynthesis.speak(frase)
}
