import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const AMIGA = ID(3)
const SEM = ID(4)

export async function testarPerfilBio() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(
    `insert into auth.users (id, email) values ($1,'a@t.com'),($2,'b@t.com'),($3,'c@t.com')`,
    [ALUNA, AMIGA, SEM],
  )
  await db.exec(`
    update public.perfis set nome = 'Maria Lima', apelido = null where id = '${ALUNA}';
    update public.perfis set acesso_inicio_em = now() - interval '2 days' where id in ('${ALUNA}', '${AMIGA}');
  `)
  await t.comoAluna(ALUNA)
  await db.exec(`update public.perfis set bio = 'Nutricionista e mãe de 2' where id = '${ALUNA}'`)
  await esperaErro(
    'bio com mais de 120 letras não entra',
    `update public.perfis set bio = repeat('a', 121) where id = '${ALUNA}'`,
    '23514',
  )
  await t.comoAluna(AMIGA)
  await esperaValor(
    'a colega vê nome e bio',
    `select nome || ':' || bio from public.perfil_da_turma('${ALUNA}')`,
    'Maria:Nutricionista e mãe de 2',
  )
  await esperaValor(
    'bio vazia volta nula',
    `select (bio is null)::text from public.perfil_da_turma('${AMIGA}')`,
    'true',
  )
  await t.comoAluna(SEM)
  await esperaValor(
    'sem acesso não vê',
    `select count(*)::int from public.perfil_da_turma('${ALUNA}')`,
    0,
  )
  await t.comoDono()
  return t.fim('perfil com bio')
}
