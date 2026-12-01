import { useEffect, useState } from 'react'
import { cupomVale, precosComCupom } from '@/domain/cupom'
import { descontoOferta, precosVigentes } from '@/domain/precos'
import { useConfiguracao } from '@/features/configuracao'
import { AvisoCookies } from '@/components/ui'
import { eventoMeta } from '@/lib/pixelMeta'
import { iniciarRevelar } from '@/lib/revelar'
import { Banner } from '../components/Banner'
import { CampoCupom } from '../components/CampoCupom'
import { DadosCartao } from '../components/DadosCartao'
import { DadosPessoais } from '../components/DadosPessoais'
import { Lateral } from '../components/Lateral'
import { Pagamento } from '../components/Pagamento'
import { PixGerado } from '../components/PixGerado'
import { Resumo } from '../components/Resumo'
import { ResumoQuiz } from '../components/ResumoQuiz'
import { totalParcelado, valorDoPlano, valorQuiz } from '../components/valores'
import { useCheckout } from '../hooks/useCheckout'
import { useCupom, usePlanoDoCupom } from '../hooks/useCupom'
import { useFinalizar } from '../hooks/useFinalizar'
import { textos } from '../textos'

/** Pixel da Meta: visita e início da compra. */
function useEventosCheckout() {
  useEffect(() => iniciarRevelar(), [])
  useEffect(() => {
    eventoMeta('PageView')
    eventoMeta('InitiateCheckout', { currency: 'BRL' })
  }, [])
}

const Voltar = () => (
  <a
    href="/"
    className="inline-flex min-h-11 items-center self-center text-sm text-suave underline underline-offset-4"
  >
    {textos.voltar}
  </a>
)

/** Checkout próprio, no formato do Hotmart: resumo, dados, pagamento e lateral de confiança. */
export function CheckoutPage() {
  const config = useConfiguracao()
  const [agora] = useState(() => new Date())
  const cupom = useCupom()
  const precos = precosComCupom(precosVigentes(agora, config), cupom.aplicado)
  const { form, cpf, whatsapp, cartao, quiz } = useCheckout()
  const [plano, parcelas] = [form.watch('plano'), Number(form.watch('parcelas'))]
  usePlanoDoCupom(cupom.aplicado, plano, (p) => form.setValue('plano', p))
  const vale = !quiz && cupom.aplicado && cupomVale(cupom.aplicado, plano)
  const { finalizar, enviando, erro, resultado, recomecar } = useFinalizar(
    plano,
    vale ? cupom.aplicado!.codigo : null,
    quiz,
  )
  const valor = quiz ? valorQuiz(quiz, config.plano, plano) : valorDoPlano(precos, plano, parcelas)
  useEventosCheckout()
  return (
    <main className="min-h-dvh bg-creme px-5 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        {!quiz && <Banner emOferta={precos.emOferta} desconto={descontoOferta(config)} />}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <form
            data-revelar
            onSubmit={form.handleSubmit(finalizar)}
            noValidate
            className="flex flex-col gap-8 rounded-[1.75rem] border border-ora/10 bg-[#fbfaf7] p-6 sm:p-8"
          >
            {quiz && (
              <ResumoQuiz quiz={quiz} precos={config.plano} campo={form.register('plano')} />
            )}
            {!quiz && <Resumo precos={precos} plano={plano} campo={form.register('plano')} />}
            {!quiz && <CampoCupom plano={plano} {...cupom} />}
            <DadosPessoais
              register={form.register}
              erros={form.formState.errors}
              cpf={cpf}
              whatsapp={whatsapp}
            />
            {resultado && (
              <PixGerado pedido={resultado.pedido} pix={resultado.pix} aoGerarOutro={recomecar} />
            )}
            {!resultado && (
              <Pagamento plano={plano} valor={valor} enviando={enviando} erro={erro}>
                <DadosCartao
                  register={form.register}
                  erros={form.formState.errors}
                  campos={cartao}
                  totalCentavos={plano === 'parcelado' ? totalParcelado(precos) : undefined}
                />
              </Pagamento>
            )}
          </form>
          <Lateral />
        </div>
        <Voltar />
      </div>
      <AvisoCookies />
    </main>
  )
}
