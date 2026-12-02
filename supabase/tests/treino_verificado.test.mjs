import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const AMIGA = ID(3)
const selo = (id) =>
  `select verificado_em is not null from public.checkins where perfil_id = '${id}' and tipo = 'treino'`

async function montar(db) {
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com'),($2,'b@t.com')`, [
    ALUNA,
    AMIGA,
  ])
  await db.exec(
    `update public.perfis set acesso_inicio_em = now() - interval '2 days' where id in ('${ALUNA}', '${AMIGA}')`,
  )
}

async function selar(t) {
  const { esperaValor, esperaErro, db } = t
  await t.comoAluna(ALUNA)
  await esperaValor(
    'sem treino hoje não há o que verificar',
    'select public.verificar_treino(30)',
    false,
  )
  await db.query(`select public.fazer_checkin('treino', '${ALUNA}/t.webp', 'musculacao', 45)`)
  await esperaValor(
    'precisão fora de 0 a 500 m não sela',
    'select public.verificar_treino(900)',
    false,
  )
  await esperaValor(
    'treino de agora com localização ganha o selo',
    'select public.verificar_treino(30)',
    true,
  )
  await esperaValor('o selo fica no check-in', selo(ALUNA), true)
  await esperaValor('selar de novo não muda nada', 'select public.verificar_treino(10)', false)
  await esperaValor(
    'precisão guardada é a da primeira vez',
    `select precisao_m from public.checkins where perfil_id = '${ALUNA}' and tipo = 'treino'`,
    30,
  )
  await esperaErro(
    'aluna não grava o selo direto na tabela',
    `update public.checkins set verificado_em = now() where perfil_id = '${ALUNA}'`,
    '42501',
  )
}

async function atrasado(t) {
  const { esperaValor, db } = t
  await t.comoAluna(AMIGA)
  await db.query(`select public.fazer_checkin('treino', '${AMIGA}/t.webp', 'corrida', 30)`)
  await t.comoDono()
  await db.exec(
    `update public.checkins set created_at = now() - interval '20 minutes' where perfil_id = '${AMIGA}'`,
  )
  await t.comoAluna(AMIGA)
  await esperaValor(
    'depois de 15 minutos não ganha mais o selo',
    'select public.verificar_treino(30)',
    false,
  )
  await t.comoAnon()
  await t.esperaErro('sem login não chama', 'select public.verificar_treino(30)', '42501')
}

export async function testarTreinoVerificado() {
  const t = await criarBanco()
  await montar(t.db)
  await selar(t)
  await atrasado(t)
  await t.comoDono()
  return t.fim('treino verificado')
}
