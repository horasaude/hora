import { criarBanco } from './harness.mjs'
import { ID, montar } from './pagamentos.test.mjs'

const ADMIN = ID(1)
const ALUNA = ID(2)
const PLANO = ID(201)

const LEAD = (objetivo = 'sem_caneta', meses = 6, whatsapp = '34999998888') => `
  insert into public.quiz_leads (nome, email, whatsapp, objetivo, meses, respostas)
  values ('Joana', 'joana@t.com', '${whatsapp}', '${objetivo}', ${meses}, '{"idade":"30"}')`

const PEDIDO_6 = `
  insert into public.pedidos (id, nome, email, cpf, whatsapp, plano, valor_centavos, parcelas, oferta, meses_acesso, objetivo)
  values ('${PLANO}', 'Joana Lima', 'joana@t.com', '52998224725', '34999998888', 'recorrente', 7990, 6, false, 6, 'sem_caneta')`

const evento = (c) =>
  `insert into public.eventos_pagamento (tipo, recurso_id, status, pedido_id) values ('subscription_authorized_payment', '${c}', 'approved', '${PLANO}')`
const cobrar = `select public.cobranca_assinatura('${PLANO}', true, now(), null) ->> 'status'`

async function leads(t) {
  const { esperaValor, esperaErro } = t
  await t.comoServico()
  await esperaValor('service role grava o lead do quiz', `${LEAD()} returning 1`, 1)
  await esperaErro('objetivo fora da lista é recusado', LEAD('secar'), '23514')
  await esperaErro('plano de 4 meses é recusado', LEAD('massa', 4), '23514')
  await esperaErro('WhatsApp com letras é recusado', LEAD('manter', 3, '34abc'), '23514')
  await t.comoAnon()
  await esperaErro('visitante não lê os leads', 'select * from public.quiz_leads', '42501')
  await esperaErro('visitante não grava direto', LEAD(), '42501')
  await t.comoAluna(ALUNA)
  await esperaValor('aluna não vê os leads', 'select count(*)::int from public.quiz_leads', 0)
  await t.comoAluna(ADMIN)
  await esperaValor('admin vê os leads', 'select count(*)::int from public.quiz_leads', 1)
}

async function plano(t) {
  const { esperaValor, db } = t
  await t.comoDono()
  await esperaValor(
    'preço do plano por objetivo tem padrão',
    "select plano_mensal || '/' || plano_primeiro_mes from public.configuracoes",
    '7990/4990',
  )
  await db.exec(PEDIDO_6)
  await esperaValor(
    'pedido de 6 meses é aceito',
    `select meses_acesso from public.pedidos where id = '${PLANO}'`,
    6,
  )
  await t.comoServico()
  await db.query(`select public.registrar_assinatura('${PLANO}', 'mp-q6', null)`)
  for (const c of ['q1', 'q2', 'q3', 'q4', 'q5']) await db.query(evento(c))
  await esperaValor('com 5 de 6 a assinatura segue ativa', cobrar, 'ativa')
  await db.query(evento('q6'))
  await esperaValor('na 6ª mensalidade o plano de 6 meses conclui', cobrar, 'concluida')
}

export async function testarQuizPlano() {
  const t = await criarBanco()
  await montar(t.db)
  await leads(t)
  await plano(t)
  await t.comoDono()
  return t.fim('quiz e plano por objetivo')
}
