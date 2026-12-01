import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { entrarComCodigo, pedirCodigo } from '../api/whatsapp.api'

export function usePedirCodigo() {
  return useMutation({ mutationFn: pedirCodigo })
}

export function useEntrarComCodigo() {
  const navegar = useNavigate()
  return useMutation({
    mutationFn: ({ celular, codigo }: { celular: string; codigo: string }) =>
      entrarComCodigo(celular, codigo),
    onSuccess: () => navegar('/app', { replace: true }),
  })
}
