import { useMutation, useQueryClient } from '@tanstack/react-query'
import { aceitarTermo, salvarPrimeiroAcesso } from '../api/primeiroAcesso.api'

/** Salva apelido e aceite de saúde (se vier o apelido) e o termo; recarrega o perfil (a área da aluna abre em seguida). */
export function useSalvarPrimeiroAcesso() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: async (apelido: string | null) => {
      if (apelido) await salvarPrimeiroAcesso(apelido)
      await aceitarTermo()
    },
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['meu-perfil'] }),
  })
}
