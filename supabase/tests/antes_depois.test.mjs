import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ADMIN = ID(1)
const ALUNA = ID(2)
const NOVA = ID(3)
const fotos = (p) => `'${p}/af.webp', '${p}/al.webp', '${p}/df.webp', '${p}/dl.webp'`
const fim = `select (acesso_fim_em::date - public.hoje_brasilia()) from public.perfis where id = '${ALUNA}'`

export async function testarAntesDepois() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(
    `insert into auth.users (id, email) values ($1,'adm@t.com'),($2,'a@t.com'),($3,'b@t.com')`,
    [ADMIN, ALUNA, NOVA],
  )
  await db.exec(`
    update public.perfis set papel = 'admin' where id = '${ADMIN}';
    update public.perfis set acesso_inicio_em = now() - interval '300 days', acesso_fim_em = now() + interval '5 days' where id = '${ALUNA}';
    update public.perfis set acesso_inicio_em = now() - interval '10 days', acesso_fim_em = now() + interval '60 days' where id = '${NOVA}';
  `)
  await t.comoAluna(NOVA)
  await esperaValor(
    'fora da última semana não aparece',
    'select disponivel from public.minha_oferta_antes_depois()',
    false,
  )
  await esperaErro(
    'fora da última semana não envia',
    `select public.enviar_antes_depois(${fotos(NOVA)}, true)`,
    'P0001',
  )
  await t.comoAluna(ALUNA)
  await esperaValor(
    'na última semana aparece',
    'select disponivel from public.minha_oferta_antes_depois()',
    true,
  )
  await esperaErro(
    'sem autorizar não envia',
    `select public.enviar_antes_depois(${fotos(ALUNA)}, false)`,
    '22023',
  )
  await esperaErro(
    'foto de outra pasta não entra',
    `select public.enviar_antes_depois(${fotos(NOVA)}, true)`,
    '23514',
  )
  const { rows } = await db.query(`select public.enviar_antes_depois(${fotos(ALUNA)}, true) as id`)
  await esperaErro(
    'não envia duas vezes',
    `select public.enviar_antes_depois(${fotos(ALUNA)}, true)`,
    'P0001',
  )
  await esperaErro(
    'aluna não aprova',
    `select public.decidir_antes_depois('${rows[0].id}', true, null)`,
    '42501',
  )
  await t.comoAluna(ADMIN)
  await esperaValor(
    'a equipe aprova',
    `select public.decidir_antes_depois('${rows[0].id}', true, null)`,
    true,
  )
  await esperaValor(
    'aprovar de novo não faz nada',
    `select public.decidir_antes_depois('${rows[0].id}', true, null)`,
    false,
  )
  await esperaValor('ganhou 1 mês de acesso', `select (${fim}) > 30`, true)
  await t.comoAluna(ALUNA)
  await esperaValor(
    'aparece como aprovada',
    'select status from public.minha_oferta_antes_depois()',
    'aprovada',
  )
  await t.comoDono()
  return t.fim('antes e depois')
}
