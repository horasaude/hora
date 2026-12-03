import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const AMIGA = ID(3)
const SEM = ID(4)
const pontos = `select coalesce(sum(pontos), 0)::int from public.lancamentos_pontos where perfil_id = '${ALUNA}' and acao = 'suplementacao'`

export async function testarSuplementacao() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(
    `insert into auth.users (id, email) values ($1,'a@t.com'),($2,'b@t.com'),($3,'c@t.com')`,
    [ALUNA, AMIGA, SEM],
  )
  await db.exec(
    `update public.perfis set acesso_inicio_em = now() - interval '2 days' where id in ('${ALUNA}', '${AMIGA}')`,
  )
  await t.comoAluna(ALUNA)
  await esperaErro('sem nenhum item não salva', `select public.salvar_suplementacao('{}')`, '22023')
  await esperaErro(
    'item fora da lista é recusado',
    `select public.salvar_suplementacao('{creatina,cafe}')`,
    '22023',
  )
  await esperaValor(
    'marcar dá 2 pontos',
    `select public.salvar_suplementacao('{creatina,whey}')`,
    2,
  )
  await esperaValor(
    'trocar no mesmo dia não dá ponto de novo',
    `select public.salvar_suplementacao('{omega3}')`,
    0,
  )
  await esperaValor('fica só um lançamento', pontos, 2)
  await esperaValor(
    'guarda a última escolha',
    `select itens::text from public.suplementacoes`,
    '{omega3}',
  )
  await esperaErro(
    'não grava direto na tabela',
    `insert into public.suplementacoes (perfil_id, itens) values ('${ALUNA}', '{whey}')`,
    '42501',
  )
  await t.comoAluna(AMIGA)
  await esperaValor('a amiga não vê a dela', 'select count(*)::int from public.suplementacoes', 0)
  await t.comoAluna(SEM)
  await esperaErro('sem acesso não marca', `select public.salvar_suplementacao('{whey}')`, '42501')
  await t.comoDono()
  return t.fim('suplementação')
}
