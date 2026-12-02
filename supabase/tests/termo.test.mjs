import { criarBanco } from './harness.mjs'

const ALUNA = '00000000-0000-0000-0000-000000000002'

export async function testarTermo() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com')`, [ALUNA])
  await t.comoAluna(ALUNA)
  await esperaErro(
    'aluna não grava a data do termo direto',
    `update public.perfis set termo_responsabilidade_em = now() - interval '9 days' where id = '${ALUNA}'`,
    '42501',
  )
  await db.query('select public.aceitar_termo()')
  const { rows } = await db.query(
    `select termo_responsabilidade_em::text as q from public.perfis where id = '${ALUNA}'`,
  )
  await esperaValor(
    'aceite gravado com a hora do servidor',
    `select ('${rows[0].q}'::timestamptz > now() - interval '1 minute')`,
    true,
  )
  await esperaValor(
    'aceitar de novo mantém a primeira data',
    `select public.aceitar_termo()::text = '${rows[0].q}'`,
    true,
  )
  await t.comoDono()
  return t.fim('termo de responsabilidade')
}
