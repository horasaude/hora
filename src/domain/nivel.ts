// Nível do celular: em pé e reto, a foto não sai torta (corpo esticado ou encurtado).
// beta é a inclinação para a frente e para trás: 90 graus com o celular em pé.

/** Folga, em graus, para contar como nivelado. */
export const FOLGA_NIVEL = 5

/** Quanto o celular está inclinado em relação a ficar em pé (negativo: deitado para trás). */
export const inclinacao = (beta: number) => beta - 90

/** Celular em pé dentro da folga. Sem sensor (null), não trava a foto. */
export function nivelado(beta: number | null): boolean {
  return beta === null || Math.abs(inclinacao(beta)) <= FOLGA_NIVEL
}
