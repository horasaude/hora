// Avaliação corporal da aluna: lê as duas fotos da pasta dela, pede a estimativa ao Claude e grava
// o resultado (ou o pedido para refazer). Pronta também vira um registro na Minha evolução.
// A chave da IA e a de serviço ficam só aqui.
import { encodeBase64 } from '@std/encoding/base64'
import { createClient } from '@supabase/supabase-js'
import { cabecalhosCors, origemPermitida } from '../_shared/cors.ts'
import { servico } from '../_shared/servico.ts'
import { estimar, type Foto } from './ia.ts'
import { conferirEstimativa, lerPedido, type Pedido } from './validar.ts'

const LIMITE_DIA = 3

function responder(corpo: Record<string, unknown>, status: number, origem: string): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cabecalhosCors(origem), 'Content-Type': 'application/json' },
  })
}

/** Id da aluna logada com acesso ativo; senão null. */
async function alunaAtiva(req: Request): Promise<string | null> {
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
  const { data: ativo } = await dela.rpc('tem_acesso_ativo')
  return ativo === true ? data.user.id : null
}

async function foto(caminho: string): Promise<Foto> {
  const { data, error } = await servico.storage.from('evolucao').download(caminho)
  if (error || !data) throw new Error(`foto ${caminho}: ${error?.message}`)
  return {
    dados: encodeBase64(new Uint8Array(await data.arrayBuffer())),
    tipo: data.type || 'image/webp',
  }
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
  const [frente, lado] = await Promise.all([foto(p.foto_frente), foto(p.foto_lado)])
  const e = await estimar(p, frente, lado)
  const conferida = conferirEstimativa(e)
  const { fotos_ok: _, ...medidas } = e
  const linha: Record<string, unknown> = conferida.pronta
    ? { perfil_id: perfil, ...p, ...medidas, status: 'pronta', motivo: null }
    : { perfil_id: perfil, ...p, status: 'refazer', motivo: conferida.motivo }
  const { data, error } = await servico
    .from('avaliacoes_corporais')
    .insert(linha)
    .select('id, dia')
    .single()
  if (error || !data) throw new Error(`gravar: ${error?.message}`)
  if (conferida.pronta) {
    const { error: erroMedida } = await servico.from('medidas').insert({
      perfil_id: perfil,
      dia: data.dia,
      peso: p.peso,
      cintura: e.cintura,
      quadril: e.quadril,
      braco: e.braco,
      coxa: e.coxa,
      foto_path: p.foto_frente,
    })
    if (erroMedida) console.error('avaliar-corpo: medidas', erroMedida.message)
  }
  return { ok: true, id: data.id, status: linha.status, motivo: linha.motivo }
}

Deno.serve(async (req) => {
  const origem = req.headers.get('origin') ?? ''
  if (!origemPermitida(origem)) return new Response(null, { status: 403 })
  if (req.method === 'OPTIONS')
    return new Response(null, { status: 204, headers: cabecalhosCors(origem) })
  if (req.method !== 'POST') return responder({ ok: false }, 405, origem)
  const perfil = await alunaAtiva(req)
  if (!perfil) return responder({ ok: false, erro: 'sem_acesso' }, 403, origem)
  let pedido: Pedido | null = null
  try {
    pedido = lerPedido(JSON.parse((await req.text()).slice(0, 2000)), perfil)
  } catch {
    pedido = null
  }
  if (!pedido) return responder({ ok: false, erro: 'invalido' }, 400, origem)
  if (await passouDoLimite(perfil)) return responder({ ok: false, erro: 'limite' }, 429, origem)
  try {
    return responder(await avaliar(perfil, pedido), 200, origem)
  } catch (e) {
    console.error('avaliar-corpo:', e instanceof Error ? e.message : e)
    return responder({ ok: false, erro: 'falha' }, 500, origem)
  }
})
