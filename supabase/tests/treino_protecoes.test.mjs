import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const TREINO = ID(61)
const tema = (c) => `(select id from public.temas where chave = '${c}')`
const ex = (nome) => `(select id from public.exercicios where nome = '${nome}')`

async function montar(db) {
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com')`, [ALUNA])
  await db.exec(`
    update public.temas set publicado = true;
    update public.perfis set acesso_inicio_em = now() - interval '10 days' where id = '${ALUNA}';
    insert into public.treinos (id, nome, tema_id, nivel, local, publicado) values
      ('${TREINO}', 'Treino A', ${tema('emagrecimento')}, 'iniciante', 'casa', true);
    insert into public.treino_exercicios (treino_id, exercicio_id, ordem, series) values
      ('${TREINO}', ${ex('Agachamento livre')}, 0, 3);
  `)
}

const concluir = (series, inicio = "now() - interval '40 minutes'") =>
  `insert into public.treinos_feitos (treino_id, series, iniciado_em, concluido_em)
   values ('${TREINO}', '${series}', ${inicio}, now())
   on conflict (perfil_id, treino_id, data) do update
   set series = excluded.series, iniciado_em = excluded.iniciado_em, concluido_em = excluded.concluido_em`

export async function testarTreinoProtecoes() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await montar(db)
  await t.comoAluna(ALUNA)
  await esperaErro(
    'início no futuro não entra',
    concluir('{"0": 1}', "now() + interval '1 hour'"),
    '22023',
  )
  await db.exec(concluir('{"0": 1}'))
  await esperaValor(
    'guarda a hora do início',
    `select (iniciado_em < now() - interval '30 minutes')::text from public.treinos_feitos`,
    'true',
  )
  await esperaErro('treino finalizado não é refeito', concluir('{"0": 3}'), 'P0001')
  await esperaErro(
    'retomado_em não é gravado à mão',
    `update public.treinos_feitos set retomado_em = now()`,
    'P0001',
  )
  await esperaValor(
    'retomar devolve as séries',
    `select (public.retomar_treino('${TREINO}') ->> '0')::int`,
    1,
  )
  await db.exec(concluir('{"0": 3}', 'now()'))
  await esperaValor(
    'depois de retomar conclui de novo e o início fica o primeiro',
    `select (series ->> '0') || ':' || (iniciado_em < now() - interval '30 minutes')::text from public.treinos_feitos`,
    '3:true',
  )
  await esperaErro('retomar só uma vez', `select public.retomar_treino('${TREINO}')`, 'P0001')
  await t.comoDono()
  return t.fim('treino_protecoes')
}
