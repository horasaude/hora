import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const NOVA = ID(3)
const dia = (n) => `public.hoje_brasilia() - ${n}`
const marcar = (n, tipo) => `select public.registrar_dia_atrasado(${dia(n)}, '${tipo}')`

export async function testarDiasAtrasados() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com'),($2,'b@t.com')`, [
    ALUNA,
    NOVA,
  ])
  await db.exec(`
    update public.perfis set acesso_inicio_em = now() - interval '10 days' where id = '${ALUNA}';
    update public.perfis set acesso_inicio_em = now() - interval '1 hour' where id = '${NOVA}';
    insert into public.checkins (perfil_id, tipo, dia, foto_path, tipo_treino)
    values ('${ALUNA}', 'treino', ${dia(1)}, '${ALUNA}/t.webp', 'caminhada');
  `)
  await t.comoAluna(ALUNA)
  await esperaValor('sono de ontem ganha os pontos da regra', `${marcar(1, 'sono')} > 0`, true)
  await esperaValor('marcar de novo não dá ponto', marcar(1, 'sono'), 0)
  await esperaValor(
    'os pontos ficam no dia marcado',
    `select count(*)::int from public.lancamentos_pontos where perfil_id = '${ALUNA}' and acao = 'sono' and dia = ${dia(1)}`,
    1,
  )
  await db.query(marcar(1, 'agua'))
  await db.query(marcar(1, 'dieta'))
  await esperaValor(
    'com os 4 hábitos, ontem vira Venci o dia',
    `select count(*)::int from public.checkins where perfil_id = '${ALUNA}' and tipo = 'venci' and dia = ${dia(1)}`,
    1,
  )
  await esperaValor('3 dias atrás ainda pode', `${marcar(3, 'dieta')} >= 0`, true)
  await esperaErro('4 dias atrás não pode', marcar(4, 'dieta'), 'P0001')
  await esperaErro('hoje vai pelo caminho normal', marcar(0, 'sono'), 'P0001')
  await esperaErro('treino não se marca depois', marcar(1, 'treino'), '22023')
  await esperaErro('venci não se marca à mão', marcar(2, 'venci'), '22023')
  await esperaErro(
    'aluna não chama a função de pontos',
    `select public.conceder_pontos_no_dia('${ALUNA}', 'sono', 'x', ${dia(2)})`,
    '42501',
  )
  await t.comoAluna(NOVA)
  await esperaErro('antes de entrar no ORA não pode', marcar(1, 'sono'), 'P0001')
  await t.comoDono()
  return t.fim('dias atrasados')
}
