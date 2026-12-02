import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ADMIN = ID(1)
const ALUNA = ID(2)
const SEM = ID(4)
const pontos = `select coalesce(sum(pontos), 0)::int from public.lancamentos_pontos where perfil_id = '${ALUNA}' and acao = 'balanco'`
const aberto = (v) =>
  `create or replace function public.balanco_aberto() returns boolean language sql as 'select ${v}'`
const habitos = (n) =>
  `(select array_agg(id order by ordem) from (select id, ordem from public.balanco_habitos order by ordem limit ${n}) x)`

async function montar(db) {
  await db.query(
    `insert into auth.users (id, email) values ($1,'adm@t.com'),($2,'a@t.com'),($3,'c@t.com')`,
    [ADMIN, ALUNA, SEM],
  )
  await db.exec(`
    update public.perfis set papel = 'admin' where id = '${ADMIN}';
    update public.perfis set acesso_inicio_em = now() - interval '2 days' where id = '${ALUNA}';
  `)
}

export async function testarBalanco() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await montar(db)
  await esperaValor(
    'cinco hábitos de exemplo',
    'select count(*)::int from public.balanco_habitos',
    5,
  )
  await db.exec(aberto('false'))
  await t.comoAluna(ALUNA)
  await esperaValor(
    'a aluna vê os hábitos ativos',
    'select count(*)::int from public.balanco_habitos',
    5,
  )
  await esperaErro('antes das 18h não salva', `select public.salvar_balanco(7, 3, '{}')`, 'P0001')
  await t.comoDono()
  await db.exec(aberto('true'))
  await t.comoAluna(ALUNA)
  await esperaValor(
    'dois hábitos valem 4 pontos',
    `select public.salvar_balanco(7, 3, ${habitos(2)})`,
    4,
  )
  await esperaValor(
    'salvar de novo com 3 dá só o novo',
    `select public.salvar_balanco(8, 2, ${habitos(3)})`,
    2,
  )
  await esperaValor('total do dia', pontos, 6)
  await esperaValor(
    'o balanço guarda a última resposta',
    `select sono_horas || ':' || fome || ':' || cardinality(habitos) from public.balancos`,
    '8:2:3',
  )
  await esperaValor(
    'hábito que não existe é ignorado',
    `select public.salvar_balanco(8, 2, array['${ID(99)}']::uuid[])`,
    0,
  )
  await esperaErro(
    'sono fora da faixa não entra',
    `select public.salvar_balanco(20, 2, '{}')`,
    '23514',
  )
  await esperaErro(
    'aluna não grava direto',
    `insert into public.balancos (perfil_id) values ('${ALUNA}')`,
    '42501',
  )
  await esperaErro(
    'aluna não edita hábito',
    `insert into public.balanco_habitos (nome) values ('Teste')`,
    '42501',
  )
  await t.comoAluna(SEM)
  await esperaErro('sem acesso não salva', `select public.salvar_balanco(7, 3, '{}')`, '42501')
  await esperaValor(
    'sem acesso não vê hábitos',
    'select count(*)::int from public.balanco_habitos',
    0,
  )
  await t.comoAluna(ADMIN)
  await db.exec(`update public.balanco_habitos set ativo = false where ordem = 5`)
  await esperaValor(
    'a equipe vê e edita todos',
    'select count(*)::int from public.balanco_habitos where ativo',
    4,
  )
  await t.comoDono()
  return t.fim('balanço do dia')
}
