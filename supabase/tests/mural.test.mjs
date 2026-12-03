import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ADMIN = ID(1)
const ANA = ID(2)
const BIA = ID(3)
const SEM = ID(4)

export async function testarMural() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(
    `insert into auth.users (id, email) values ($1,'adm@t.com'),($2,'a@t.com'),($3,'b@t.com'),($4,'s@t.com')`,
    [ADMIN, ANA, BIA, SEM],
  )
  await db.exec(`
    update public.perfis set papel = 'admin' where id = '${ADMIN}';
    update public.perfis set acesso_inicio_em = now() - interval '10 days', acesso_fim_em = now() + interval '300 days'
      where id in ('${ANA}', '${BIA}');
  `)
  await t.comoAluna(SEM)
  await esperaErro(
    'sem acesso não publica',
    `select public.publicar_conquista('meta', 'Bati 5 kg', null)`,
    '42501',
  )
  await esperaValor(
    'sem acesso não vê o mural',
    'select count(*)::int from public.mural(null, false)',
    0,
  )
  await t.comoAluna(ANA)
  await esperaErro(
    'foto de outra pasta não entra',
    `select public.publicar_conquista('meta', 'Bati 5 kg', '${BIA}/x.webp')`,
    '23514',
  )
  await esperaErro(
    'tipo fora da lista não entra',
    `select public.publicar_conquista('xx', 'Bati 5 kg', null)`,
    '23514',
  )
  const { rows } = await db.query(
    `select public.publicar_conquista('meta', 'Bati 5 kg!', '${ANA}/a.webp') as id`,
  )
  const c = rows[0].id
  await db.query(`select public.publicar_conquista('treino', 'Primeiro agachamento', null)`)
  await db.query(`select public.publicar_conquista('treino', 'Mais um', null)`)
  await esperaErro(
    'no máximo 3 por dia',
    `select public.publicar_conquista('outra', 'Quarta', null)`,
    'P0001',
  )
  await t.comoAluna(BIA)
  await esperaValor(
    'a turma vê as conquistas',
    'select count(*)::int from public.mural(null, false)',
    3,
  )
  await esperaValor(
    'Minhas mostra só as dela',
    'select count(*)::int from public.mural(null, true)',
    0,
  )
  await esperaValor('curtir liga', `select public.curtir_conquista('${c}')`, true)
  await db.query(`select public.comentar_conquista('${c}', 'Arrasou!')`)
  await esperaValor(
    'conta curtida e comentário',
    `select curtidas + comentarios from public.mural(null, false) where id = '${c}'`,
    2,
  )
  await esperaValor('apagar de outra não apaga', `select public.apagar_conquista('${c}')`, false)
  await esperaErro('aluna não oculta', `select public.ocultar_conquista('${c}')`, '42501')
  await t.comoAluna(ADMIN)
  await esperaValor(
    'a equipe vê os comentários',
    `select count(*)::int from public.comentarios_conquista('${c}')`,
    1,
  )
  await esperaValor('a equipe oculta', `select public.ocultar_conquista('${c}')`, true)
  await t.comoAluna(BIA)
  await esperaValor('oculta sai do mural', 'select count(*)::int from public.mural(null, false)', 2)
  await esperaErro('oculta não recebe curtida', `select public.curtir_conquista('${c}')`, '42501')
  await t.comoDono()
  return t.fim('mural')
}
