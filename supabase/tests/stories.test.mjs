import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ADMIN = ID(1)
const ALUNA = ID(2)
const AMIGA = ID(3)
const SEM = ID(4)
const pontos = (id) =>
  `select coalesce(sum(pontos), 0)::int from public.lancamentos_pontos where perfil_id = '${id}' and acao in ('story', 'estorno')`

async function montar(db) {
  await db.query(
    `insert into auth.users (id, email) values ($1,'adm@t.com'),($2,'a@t.com'),($3,'b@t.com'),($4,'c@t.com')`,
    [ADMIN, ALUNA, AMIGA, SEM],
  )
  await db.exec(`
    update public.perfis set papel = 'admin' where id = '${ADMIN}';
    update public.perfis set nome = 'Maria Lima', apelido = null where id = '${ALUNA}';
    update public.perfis set nome = 'Bia Souza', apelido = 'Bia' where id = '${AMIGA}';
    update public.perfis set acesso_inicio_em = now() - interval '2 days' where id in ('${ALUNA}', '${AMIGA}');
  `)
}

async function publicar(t) {
  const { esperaValor, esperaErro, db } = t
  await t.comoAluna(ALUNA)
  await esperaErro(
    'foto de outra pasta não publica',
    `select public.publicar_story('${AMIGA}/x.webp', null)`,
    '22023',
  )
  await esperaValor(
    'primeiro story ganha 5 pontos',
    `select (public.publicar_story('${ALUNA}/1.webp', ' Treino feito ') ->> 'pontos')::int`,
    5,
  )
  await db.query(`select public.publicar_story('${ALUNA}/2.webp', null)`)
  await db.query(`select public.publicar_story('${ALUNA}/3.webp', '')`)
  await esperaErro(
    'quarto story do dia não entra',
    `select public.publicar_story('${ALUNA}/4.webp', null)`,
    'P0001',
  )
  await esperaValor('três stories valem 15 pontos', pontos(ALUNA), 15)
  await esperaValor(
    'legenda vazia fica nula e a outra sem espaço',
    `select string_agg(coalesce(legenda, '-'), ',' order by created_at) from public.stories_no_ar()`,
    'Treino feito,-,-',
  )
  await esperaErro(
    'aluna não grava direto na tabela',
    `insert into public.stories (perfil_id, foto_path) values ('${ALUNA}', 'x')`,
    '42501',
  )
  await t.comoAluna(SEM)
  await esperaErro(
    'sem acesso ativo não publica',
    `select public.publicar_story('${SEM}/1.webp', null)`,
    '42501',
  )
  await esperaValor(
    'sem acesso não vê stories',
    'select count(*)::int from public.stories_no_ar()',
    0,
  )
}

async function interagir(t) {
  const { esperaValor, esperaErro, db } = t
  await t.comoAluna(AMIGA)
  const { rows } = await db.query(
    'select id, autor from public.stories_no_ar() order by created_at limit 1',
  )
  const s = rows[0].id
  await esperaValor('autor aparece pelo primeiro nome', `select '${rows[0].autor}'`, 'Maria')
  await esperaValor('a amiga vê os três', 'select count(*)::int from public.stories_no_ar()', 3)
  await db.query(`select public.marcar_story_visto('${s}')`)
  await esperaValor('curtir liga', `select public.curtir_story('${s}')`, true)
  await esperaValor('curtir de novo desliga', `select public.curtir_story('${s}')`, false)
  await db.query(`select public.curtir_story('${s}')`)
  await db.query(`select public.comentar_story('${s}', '  Arrasou!  ')`)
  await esperaErro(
    'comentário vazio não entra',
    `select public.comentar_story('${s}', '   ')`,
    '23514',
  )
  await esperaValor(
    'o story mostra visto, curtida e comentário',
    `select visto::text || curtidas || curti::text || comentarios from public.stories_no_ar() where id = '${s}'`,
    'true1true1',
  )
  await esperaValor(
    'comentário sai sem espaço e com o apelido',
    `select autor || ':' || texto from public.comentarios_story('${s}')`,
    'Bia:Arrasou!',
  )
  await esperaValor('a amiga não apaga story alheio', `select public.apagar_story('${s}')`, false)
  const { rows: ult } = await db.query(
    'select id from public.stories_no_ar() order by created_at desc limit 1',
  )
  await esperaValor(
    'a amiga denuncia um story',
    `select public.denunciar_story('${ult[0].id}')`,
    true,
  )
  await esperaValor(
    'denunciar de novo não duplica',
    `select public.denunciar_story('${ult[0].id}')`,
    false,
  )
  await esperaValor(
    'o denunciado some para quem denunciou',
    'select count(*)::int from public.stories_no_ar()',
    2,
  )
  await esperaValor(
    'aluna não vê a contagem de denúncias',
    'select count(*)::int from public.denuncias_stories()',
    0,
  )
  await esperaErro('aluna não oculta story', `select public.ocultar_story('${s}', null)`, '42501')
  return s
}

async function moderar(t, s) {
  const { esperaValor, esperaErro, db } = t
  await t.comoAdmin(ADMIN)
  await esperaValor(
    'a equipe vê a denúncia',
    'select sum(denuncias)::int from public.denuncias_stories()',
    1,
  )
  await esperaValor(
    'a equipe oculta o story',
    `select public.ocultar_story('${s}', 'foto imprópria')`,
    true,
  )
  await esperaValor('ocultar estorna os pontos', pontos(ALUNA), 10)
  await esperaValor(
    'ocultar de novo não estorna de novo',
    `select public.ocultar_story('${s}', null)`,
    false,
  )
  await t.comoAluna(AMIGA)
  await esperaValor(
    'story oculto some da lista',
    'select count(*)::int from public.stories_no_ar()',
    1,
  )
  await esperaErro(
    'não comenta em story oculto',
    `select public.comentar_story('${s}', 'oi')`,
    '42501',
  )
  await t.comoAluna(ALUNA)
  await esperaErro('não denuncia o próprio', `select public.denunciar_story('${s}')`, '42501')
  const { rows } = await db.query('select id from public.stories_no_ar() limit 1')
  await esperaValor('a dona apaga o dela', `select public.apagar_story('${rows[0].id}')`, true)
  await esperaErro(
    'apagar não libera vaga no dia',
    `select public.publicar_story('${ALUNA}/5.webp', null)`,
    'P0001',
  )
  await t.comoDono()
  await db.exec(`update public.stories set created_at = now() - interval '25 hours'`)
  await t.comoAluna(AMIGA)
  await esperaValor(
    'depois de 24 h nada fica no ar',
    'select count(*)::int from public.stories_no_ar()',
    0,
  )
}

export async function testarStories() {
  const t = await criarBanco()
  t.comoAdmin = (id) => t.comoAluna(id)
  await montar(t.db)
  await publicar(t)
  const s = await interagir(t)
  await moderar(t, s)
  await t.comoDono()
  return t.fim('stories')
}
