import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const proxima = 'select (proxima - ultima)::int from public.minha_reavaliacao()'

const avaliacao = (dias) => `
  insert into public.avaliacoes_corporais (perfil_id, dia, status, peso, altura_cm, idade, foto_frente,
    foto_lado, gordura_pct, cintura, quadril, braco, antebraco, coxa, panturrilha, confianca)
  values ('${ALUNA}', public.hoje_brasilia() - ${dias}, 'pronta', 70, 165, 35, '${ALUNA}/a.webp',
    '${ALUNA}/b.webp', 30, 80, 100, 30, 25, 55, 35, 'alta')`

export async function testarReavaliacao() {
  const t = await criarBanco()
  const { esperaValor, db } = t
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com')`, [ALUNA])
  await db.exec(
    `update public.perfis set acesso_inicio_em = now() - interval '40 days', objetivo = 'massa' where id = '${ALUNA}'`,
  )
  await t.comoAluna(ALUNA)
  await esperaValor(
    'sem avaliação não há lembrete',
    'select count(*)::int from public.minha_reavaliacao()',
    0,
  )
  await t.comoDono()
  await db.exec(avaliacao(30))
  await db.exec(avaliacao(10))
  await t.comoAluna(ALUNA)
  await esperaValor('massa magra: a cada 25 dias', proxima, 25)
  await esperaValor(
    'conta da avaliação mais nova',
    'select (public.hoje_brasilia() - ultima)::int from public.minha_reavaliacao()',
    10,
  )
  await t.comoDono()
  await db.exec(`update public.perfis set objetivo = 'sem_caneta' where id = '${ALUNA}'`)
  await t.comoAluna(ALUNA)
  await esperaValor('emagrecimento: a cada 15 dias', proxima, 15)
  await t.comoDono()
  return t.fim('reavaliação')
}
