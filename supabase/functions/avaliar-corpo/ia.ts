// Estimativa pela foto com o Claude: confere se as fotos servem e devolve % de gordura e medidas.
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { z } from 'zod'
import type { Estimativa, Pedido } from './validar.ts'

const cliente = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') ?? '' })

const medida = z.number().nullable()
const Saida = z.object({
  fotos_ok: z.boolean(),
  motivo: z.string().nullable(),
  gordura_pct: medida,
  cintura: medida,
  quadril: medida,
  braco: medida,
  antebraco: medida,
  coxa: medida,
  panturrilha: medida,
  confianca: z.enum(['alta', 'media', 'baixa']).nullable(),
})

const INSTRUCOES = `Você estima a composição corporal de uma mulher adulta a partir de duas fotos (frente e lado) e dos dados que ela informou. O resultado entra num laudo de acompanhamento mensal, então seja consistente: mesma pessoa e mesmas condições devem dar números parecidos.

Primeiro confira as fotos. Elas servem quando: aparece uma pessoa só, de corpo inteiro (cabeça aos pés), em pé, de frente numa e de lado na outra, com roupa justa (top e legging, biquíni ou roupa íntima), luz suficiente e sem filtro pesado. Se não servirem, responda fotos_ok false, todas as medidas null e, em motivo, uma frase curta em português do Brasil dizendo o que ajustar, falando direto com ela ("Tira de novo com..."), sem travessão. Se a foto mostrar criança, mais de uma pessoa ou não for uma pessoa, recuse do mesmo jeito.

Se servirem, use a altura informada como régua para a escala da imagem e estime:
- gordura_pct: percentual de gordura corporal, como daria numa DEXA.
- perímetros em centímetros: cintura (menor circunferência do tronco), quadril (maior circunferência dos glúteos), braço (meio do braço relaxado), antebraço (maior circunferência), coxa (meio da coxa) e panturrilha (maior circunferência).
- confianca: alta, media ou baixa, conforme a qualidade das fotos e o quanto a roupa deixa ver o contorno.
Use uma casa decimal e motivo null. Responda só no formato pedido.`

const imagem = (dados: string, tipo: string): Anthropic.ImageBlockParam => ({
  type: 'image',
  source: { type: 'base64', media_type: tipo as 'image/webp', data: dados },
})

export type Foto = { dados: string; tipo: string }

export async function estimar(p: Pedido, frente: Foto, lado: Foto): Promise<Estimativa> {
  const resposta = await cliente.messages.parse({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'high', format: zodOutputFormat(Saida) },
    system: INSTRUCOES,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Foto de frente:' },
          imagem(frente.dados, frente.tipo),
          { type: 'text', text: 'Foto de lado:' },
          imagem(lado.dados, lado.tipo),
          {
            type: 'text',
            text: `Peso: ${p.peso} kg. Altura: ${p.altura_cm} cm. Idade: ${p.idade} anos. Sexo: feminino.`,
          },
        ],
      },
    ],
  })
  if (resposta.stop_reason === 'refusal' || !resposta.parsed_output) {
    return { ...VAZIA, motivo: null }
  }
  return resposta.parsed_output
}

const VAZIA: Estimativa = {
  fotos_ok: false,
  motivo: null,
  gordura_pct: null,
  cintura: null,
  quadril: null,
  braco: null,
  antebraco: null,
  coxa: null,
  panturrilha: null,
  confianca: null,
}
