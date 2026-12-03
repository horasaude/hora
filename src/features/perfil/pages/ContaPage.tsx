import { Notificacoes } from '@/features/checkin'
import { PreferenciasTreino } from '@/features/treinos'
import { Configuracoes } from '../components/Configuracoes'
import { Topo } from '../components/Topo'

/** Perfil > Minha conta: preferências de treino, notificações e configurações. */
export function ContaPage() {
  return (
    <section className="flex flex-col gap-5 lg:gap-6">
      <Topo />
      <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
        <PreferenciasTreino />
        <div className="flex flex-col gap-5 lg:gap-6">
          <Notificacoes />
          <Configuracoes />
        </div>
      </div>
    </section>
  )
}
