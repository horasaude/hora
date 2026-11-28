// Avaliação corporal da aluna: as medidas chegam lidas das fotos no aparelho dela; o percentual de
// gordura é calculado aqui (fórmula do NHANES) e a avaliação é gravada. Também vira um registro na
// Minha evolução. A chave de serviço fica só aqui.
import { createClient } from '@supabase/supabase-js'
import { cabecalhosCors, origemPermitida } from '../_shared/cors.ts'
import { servico } from '../_shared/servico.ts'
import { percentualGordura } from './gordura.ts'
import { lerPedido, type Pedido } from './validar.ts'

const LIMITE_DIA = 3
/** Em teste: só a conta de desenvolvedora usa, sem limite por dia. Liberar = false. */
const EM_TESTE = false

function responder(corpo: Record<string, unknown>, status: number, origem: string): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cabecalhosCors(origem), 'Content-Type': 'application/json' },
  })
}

type Quem = { id: string; dev: boolean }

/** Aluna logada com acesso ativo (ou a conta de desenvolvedora); senão null. */
async function alunaAtiva(req: Request): Promise<Quem | null> {
  const autorizacao = req.headers.get('authorization') ?? ''
  const token = autorizacao.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data } = await servico.auth.getUser(token)
  if (!data.user) return null
  const dela = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    {
      global: { headers: { Authorization: autorizacao } },
      auth: { persistSession: false },
    },
  )
  const [{ data: ativo }, { data: perfil }] = await Promise.all([
    dela.rpc('tem_acesso_ativo'),
    servico.from('perfis').select('desenvolvedora').eq('id', data.user.id).single(),
  ])
  const dev = perfil?.desenvolvedora === true
  if (EM_TESTE && !dev) return null
  return ativo === true || dev ? { id: data.user.id, dev } : null
}

async function passouDoLimite(perfil: string): Promise<boolean> {
  const desde = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const { count } = await servico
    .from('avaliacoes_corporais')
    .select('id', { count: 'exact', head: true })
    .eq('perfil_id', perfil)
    .gte('created_at', desde)
  return (count ?? 0) >= LIMITE_DIA
}

async function avaliar(perfil: string, p: Pedido) {
  const linha = {
    perfil_id: perfil,
    ...p,
    gordura_pct: percentualGordura(p),
    confianca: 'alta',
    status: 'pronta',
  }
  const { data, error } = await servico
    .from('avaliacoes_corporais')
    .insert(linha)
    .select('id, dia')
    .single()
  if (error || !data) throw new Error(`gravar: ${error?.message}`)
  const { error: erroMedida } = await servico.from('medidas').insert({
    perfil_id: perfil,
    dia: data.dia,
    peso: p.peso,
    cintura: p.cintura,
    quadril: p.quadril,
    braco: p.braco,
    coxa: p.coxa,
    foto_path: p.foto_frente,
  })
  if (erroMedida) console.error('avaliar-corpo: medidas', erroMedida.message)
  return { ok: true, id: data.id, status: 'pronta' }
}

Deno.serve(async (req) => {
  const origem = req.headers.get('origin') ?? ''
  if (!origemPermitida(origem)) return new Response(null, { status: 403 })
  if (req.method === 'OPTIONS')
    return new Response(null, { status: 204, headers: cabecalhosCors(origem) })
  if (req.method !== 'POST') return responder({ ok: false }, 405, origem)
  const quem = await alunaAtiva(req)
  if (!quem) return responder({ ok: false, erro: 'sem_acesso' }, 403, origem)
  const perfil = quem.id
  let pedido: Pedido | null = null
  try {
    pedido = lerPedido(JSON.parse((await req.text()).slice(0, 2000)), perfil)
  } catch {
    pedido = null
  }
  if (!pedido) return responder({ ok: false, erro: 'invalido' }, 400, origem)
  if (!quem.dev && (await passouDoLimite(perfil)))
    return responder({ ok: false, erro: 'limite' }, 429, origem)
  try {
    return responder(await avaliar(perfil, pedido), 200, origem)
  } catch (e) {
    console.error('avaliar-corpo:', e instanceof Error ? e.message : e)
    return responder({ ok: false, erro: 'falha' }, 500, origem)
  }
})
