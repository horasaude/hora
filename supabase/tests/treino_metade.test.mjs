import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const AMIGA = ID(3)
const TREINO = ID(61)
const tema = (c) => `(select id from public.temas where chave = '${c}')`
const ex = (nome) => `(select id from public.exercicios where nome = '${nome}')`
const pontos = (id) =>
  `select coalesce(sum(pontos), 0)::int from public.lancamentos_pontos where perfil_id = '${id}' and acao = 'treino_foto'`

async function montar(db) {
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com'),($2,'b@t.com')`, [
    ALUNA,
    AMIGA,
  ])
  await db.exec(`
    update public.temas set publicado = true;
    update public.perfis set acesso_inicio_em = now() - interval '10 days' where id in ('${ALUNA}', '${AMIGA}');
    insert into public.treinos (id, nome, tema_id, nivel, local, publicado) values
      ('${TREINO}', 'Treino A', ${tema('emagrecimento')}, 'iniciante', 'casa', true);
    insert into public.treino_exercicios (treino_id, exercicio_id, ordem, series) values
      ('${TREINO}', ${ex('Agachamento livre')}, 0, 3), ('${TREINO}', ${ex('Prancha frontal')}, 1, 3);
  `)
}

const feito = (series) =>
  `insert into public.treinos_feitos (perfil_id, treino_id, series, concluido_em)
   values ('${ALUNA}', '${TREINO}', '${series}', now())
   on conflict (perfil_id, treino_id, data) do update set series = excluded.series, concluido_em = now()`

async function musculacao(t) {
  const { esperaValor, db } = t
  await t.comoAluna(ALUNA)
  await esperaValor(
    'musculação com outra atividade, sem treino do app, entra sem pontos',
    `select pontos from public.fazer_checkin('treino', '${ALUNA}/t.webp', 'yoga,musculacao', 40)`,
    0,
  )
  await esperaValor(
    'o check-in ficou registrado',
    `select count(*)::int from public.checkins where tipo = 'treino'`,
    1,
  )
  await t.comoDono()
  await db.exec(feito('{"0": 1, "1": 1}'))
  await esperaValor('2 de 6 séries: ainda sem pontos', pontos(ALUNA), 0)
  await db.exec(feito('{"0": 20}'))
  await esperaValor('série acima do total conta só até o total (3 de 6)', pontos(ALUNA), 10)
  await db.exec(feito('{"0": 3, "1": 3}'))
  await esperaValor('concluir de novo não dá ponto em dobro', pontos(ALUNA), 10)
  await t.comoAluna(ALUNA)
  await esperaValor(
    'ela vê as séries do treino de hoje',
    `select feitas || '/' || total from public.minhas_series_hoje()`,
    '6/6',
  )
}

async function outros(t) {
  const { esperaValor } = t
  await t.comoAluna(AMIGA)
  await esperaValor(
    'caminhada vale só com a foto',
    `select pontos from public.fazer_checkin('treino', '${AMIGA}/t.webp', 'caminhada', 30)`,
    10,
  )
  await t.esperaErro(
    'aluna não chama a conta de séries direto',
    `select public.metade_das_series('${AMIGA}', current_date)`,
    '42501',
  )
}

async function antesDoCheckin(t) {
  const { esperaValor, db } = t
  await t.comoDono()
  await db.exec(`
    delete from public.lancamentos_pontos where perfil_id = '${ALUNA}';
    delete from public.checkins where perfil_id = '${ALUNA}';
    delete from public.treinos_feitos where perfil_id = '${ALUNA}';
  `)
  await db.exec(feito('{"0": 3}'))
  await esperaValor('treino do app sem check-in ainda não pontua', pontos(ALUNA), 0)
  await t.comoAluna(ALUNA)
  await esperaValor(
    'check-in depois de metade das séries pontua',
    `select pontos from public.fazer_checkin('treino', '${ALUNA}/t2.webp', 'musculacao', 40)`,
    10,
  )
}

export async function testarTreinoMetade() {
  const t = await criarBanco()
  await montar(t.db)
  await musculacao(t)
  await outros(t)
  await antesDoCheckin(t)
  await t.comoDono()
  return t.fim('treino com metade das séries')
}
