import { criarBanco } from './harness.mjs'

const ID = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const ALUNA = ID(2)
const evento = `select meta_evento || ':' || coalesce((meta_evento_data - public.hoje_brasilia())::text, '-') from public.perfis where id = '${ALUNA}'`

export async function testarEventoMeta() {
  const t = await criarBanco()
  const { esperaValor, esperaErro, db } = t
  await db.query(`insert into auth.users (id, email) values ($1,'a@t.com')`, [ALUNA])
  await db.exec(`update public.perfis set acesso_inicio_em = now() - interval '2 days', treino_local = 'casa',
    objetivo = 'sem_caneta', peso_meta = 60 where id = '${ALUNA}'`)
  await t.comoAluna(ALUNA)
  await esperaValor(
    'ela marca o evento e a data',
    `select public.definir_evento('aniversario', public.hoje_brasilia() + 30)::text || 'x'`,
    'x',
  )
  await esperaValor('evento guardado', evento, 'aniversario:30')
  await esperaErro('evento fora da lista', `select public.definir_evento('festa', null)`, '22023')
  await esperaErro(
    'data no passado é recusada',
    `select public.definir_evento('viagem', public.hoje_brasilia() - 1)`,
    '22023',
  )
  await esperaErro(
    'ela não chama a lista de lembretes',
    'select * from public.lembretes_de_meta()',
    '42501',
  )
  await t.comoDono()
  await db.exec(`insert into public.push_inscricoes (perfil_id, endpoint, p256dh, auth)
    values ('${ALUNA}', 'https://push.exemplo/1', 'k', 'a')`)
  await esperaValor(
    'o lembrete diário leva a meta e os dias até o evento',
    'select evento || peso_meta::int || dias from public.lembretes_de_meta()',
    'aniversario6030',
  )
  return t.fim('evento da meta')
}
