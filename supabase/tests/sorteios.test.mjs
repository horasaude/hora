import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ADMIN = ID(1)
const ALUNA = ID(2)
const AMIGA = ID(3)
const S1 = ID(71)
const S2 = ID(72)

async function montar(db) {
  await db.query(
    `insert into auth.users (id, email) values ($1,'adm@t.com'),($2,'a@t.com'),($3,'b@t.com')`,
    [ADMIN, ALUNA, AMIGA],
  )
  await db.exec(`
    update public.perfis set papel = 'admin' where id = '${ADMIN}';
    update public.perfis set nome = 'Maria Lima', acesso_inicio_em = now() - interval '5 days' where id = '${ALUNA}';
    update public.perfis set nome = 'Bia Souza', acesso_inicio_em = now() - interval '5 days' where id = '${AMIGA}';
    select public.conceder_pontos('${ALUNA}', 'ajuste', 'painel', null, 50, 'teste');
  `)
}

export async function testarSorteios() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await montar(db)
  await t.comoAluna(ADMIN)
  await db.exec(`
    insert into public.sorteios (id, titulo, premio, detalhe, sorteia_em, pontos_minimos)
    values ('${S1}', 'Sorteio de dezembro', 'Kit ORA', 'Voucher ORA-123', now() + interval '1 day', 30),
           ('${S2}', 'Sorteio relâmpago', 'Squeeze', null, now() + interval '2 days', 0);
  `)
  await t.comoAluna(AMIGA)
  await esperaValor(
    'aluna não vê a tabela (prêmio escondido)',
    'select count(*)::int from public.sorteios',
    0,
  )
  await esperaValor(
    'antes da data: prêmio escondido',
    `select coalesce(premio, '-') || ':' || sorteado::text from public.meus_sorteios() where id = '${S1}'`,
    '-:false',
  )
  await esperaValor(
    'sem pontos mínimos não participa',
    `select participo::text from public.meus_sorteios() where id = '${S1}'`,
    'false',
  )
  await esperaValor(
    'sem mínimo participa',
    `select participo::text from public.meus_sorteios() where id = '${S2}'`,
    'true',
  )
  await t.comoDono()
  await db.exec(
    `update public.sorteios set sorteia_em = now() - interval '1 minute' where id = '${S1}'`,
  )
  await t.comoAluna(ALUNA)
  await esperaValor(
    'na data sorteia sozinho entre quem pode: ela ganha e vê o prêmio',
    `select ganhei::text || ':' || premio || ':' || detalhe from public.meus_sorteios() where id = '${S1}'`,
    'true:Kit ORA:Voucher ORA-123',
  )
  await t.comoAluna(AMIGA)
  await esperaValor(
    'a outra vê quem ganhou, sem o prêmio',
    `select ganhadora || ':' || coalesce(premio, '-') from public.meus_sorteios() where id = '${S1}'`,
    'Maria:-',
  )
  await esperaValor('sorteio não se repete', 'select public.sortear_vencidos()', 0)
  await t.comoDono()
  return t.fim('sorteios')
}
