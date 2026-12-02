import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const SEM = ID(3)

async function montar(db) {
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com'),($2,'b@t.com')`, [
    ALUNA,
    SEM,
  ])
  await db.exec(
    `update public.perfis set acesso_inicio_em = now() - interval '2 days' where id = '${ALUNA}'`,
  )
}

async function compartilhar(t) {
  const { esperaValor, esperaErro, db } = t
  await t.comoAluna(ALUNA)
  await esperaErro(
    'sem treino hoje não ganha',
    'select public.compartilhei_no_instagram()',
    'P0001',
  )
  await db.query(`select public.fazer_checkin('treino', '${ALUNA}/t.webp', 'musculacao', 45)`)
  await esperaValor('com treino ganha 10 pontos', 'select public.compartilhei_no_instagram()', 10)
  await esperaValor(
    'de novo no mesmo dia não ganha',
    'select public.compartilhei_no_instagram()',
    0,
  )
  await esperaValor(
    'fica um lançamento só',
    `select count(*)::int from public.lancamentos_pontos where perfil_id = '${ALUNA}' and acao = 'story_instagram'`,
    1,
  )
  await t.comoAluna(SEM)
  await esperaErro('sem acesso não chama', 'select public.compartilhei_no_instagram()', '42501')
  await t.comoAnon()
  await esperaErro('sem login não chama', 'select public.compartilhei_no_instagram()', '42501')
}

export async function testarStoryInstagram() {
  const t = await criarBanco()
  await montar(t.db)
  await compartilhar(t)
  await t.comoDono()
  return t.fim('story no instagram')
}
