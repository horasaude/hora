import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const [ADMIN, ALUNA, OUTRA] = [ID(1), ID(2), ID(3)]
const AV = ID(900)

async function montar(db) {
  await db.query(
    `insert into auth.users (id, email, encrypted_password) values
      ($1,'admin@t.com','x'),($2,'aluna@t.com','x'),($3,'outra@t.com','x')`,
    [ADMIN, ALUNA, OUTRA],
  )
  await db.exec(`update public.perfis set papel = 'admin' where id = '${ADMIN}'`)
}

const inserir = (id, perfil, extra = '') => `
  insert into public.avaliacoes_corporais (id, perfil_id, status, peso, altura_cm, idade,
    foto_frente, foto_lado, gordura_pct, cintura, quadril, braco, antebraco, coxa, panturrilha,
    confianca${extra ? ', motivo' : ''})
  values ('${id}', '${perfil}', 'pronta', 70, 165, 35, '${perfil}/a.webp', '${perfil}/b.webp',
    30, 75, 100, 28, 23, 55, 36, 'media'${extra ? `, '${extra}'` : ''})`

async function regras(t) {
  const { esperaErro, esperaValor } = t
  await t.comoAluna(ALUNA)
  await esperaErro('aluna não grava avaliação direto', inserir(ID(901), ALUNA), '42501')
  await t.comoServico()
  await t.db.query(inserir(AV, ALUNA))
  await esperaErro(
    'foto fora da pasta dela',
    inserir(ID(902), ALUNA).replace(`'${ALUNA}/a.webp'`, `'${OUTRA}/a.webp'`),
  )
  await esperaErro(
    'pedir para refazer exige o motivo',
    `insert into public.avaliacoes_corporais (perfil_id, status, peso, altura_cm, idade, foto_frente, foto_lado)
     values ('${ALUNA}', 'refazer', 70, 165, 35, '${ALUNA}/c.webp', '${ALUNA}/d.webp')`,
  )
  await esperaValor(
    'avaliação sem fotos grava',
    `insert into public.avaliacoes_corporais (perfil_id, status, peso, altura_cm, idade, gordura_pct,
       cintura, quadril, braco, antebraco, coxa, panturrilha, confianca)
     values ('${OUTRA}', 'pronta', 70, 165, 35, 30, 75, 100, 28, 23, 55, 36, 'media') returning 1`,
    1,
  )
  await t.db.query(`delete from public.avaliacoes_corporais where perfil_id = '${OUTRA}'`)
  await t.comoAluna(OUTRA)
  await esperaValor(
    'outra aluna não vê',
    'select count(*)::int from public.avaliacoes_corporais',
    0,
  )
  await t.comoAluna(ADMIN)
  await esperaValor('profissional vê', 'select count(*)::int from public.avaliacoes_corporais', 1)
}

async function ajuste(t) {
  const { esperaErro, esperaValor } = t
  await t.comoAluna(ALUNA)
  await esperaErro(
    'aluna não ajusta a gordura',
    `select public.ajustar_gordura('${AV}', 25)`,
    '42501',
  )
  await t.comoAluna(ADMIN)
  await esperaErro('gordura fora da faixa', `select public.ajustar_gordura('${AV}', 90)`, '22023')
  await t.db.query(`select public.ajustar_gordura('${AV}', 27.36)`)
  await esperaValor(
    'profissional ajusta com a bioimpedância e fica registrado',
    `select gordura_pct::text || '-' || ajustada_por::text from public.avaliacoes_corporais where id = '${AV}'`,
    `27.4-${ADMIN}`,
  )
  await t.comoAluna(ALUNA)
  await t.db.query(`delete from public.avaliacoes_corporais where id = '${AV}'`)
  await esperaValor('dona apaga a dela', 'select count(*)::int from public.avaliacoes_corporais', 0)
}

export async function testarAvaliacaoCorporal() {
  const t = await criarBanco()
  await montar(t.db)
  await regras(t)
  await ajuste(t)
  return t.fim('avaliacao corporal')
}
