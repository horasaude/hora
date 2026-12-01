import { criarBanco } from './harness.mjs'
import { ID, montar } from './pagamentos.test.mjs'

const ALUNA = ID(2)
const OUTRA = ID(3)
const PEDIDO = ID(301)

const LEAD = `
  insert into public.quiz_leads (id, nome, email, whatsapp, objetivo, meses, respostas)
  values ('${ID(302)}', 'Ana', 'ana@t.com', '11999998888', 'massa', 6, '{"peso": 55, "meta": 59}')`
const PEDIDO_QUIZ = `
  insert into public.pedidos (id, nome, email, cpf, whatsapp, plano, valor_centavos, parcelas, oferta, meses_acesso, objetivo, quiz_id)
  values ('${PEDIDO}', 'Ana Souza', 'ana@t.com', '52998224725', '11999998888', 'pix', 44940, 1, false, 6, 'massa', '${ID(302)}')`
const campo = (c, id = ALUNA) => `select ${c} from public.perfis where id = '${id}'`

async function pedido(t) {
  const { esperaValor, db } = t
  await t.comoDono()
  await db.exec(`${LEAD}; ${PEDIDO_QUIZ}`)
  await t.comoServico()
  await db.query(`select public.aprovar_pedido('${PEDIDO}', '${ALUNA}', now())`)
  await t.comoDono()
  await esperaValor('pedido do quiz grava o objetivo na aluna', campo('objetivo'), 'massa')
  await esperaValor('peso do quiz vira o peso inicial', campo('peso_inicial::text'), '55.0')
  await esperaValor('meta do quiz vira a meta', campo('peso_meta::text'), '59.0')
}

async function aluna(t) {
  const { esperaValor, esperaErro, db } = t
  await t.comoAluna(ALUNA)
  await esperaValor(
    'plano mostra o tema do objetivo',
    "select public.meu_plano() -> 'tema' ->> 'chave'",
    'ganho_massa',
  )
  await esperaValor(
    'sem medida o peso atual é vazio',
    "select public.meu_plano() ->> 'peso_atual'",
    null,
  )
  await db.query('insert into public.medidas (peso) values (56.5)')
  await esperaValor(
    'peso atual vem da última medida',
    "select public.meu_plano() ->> 'peso_atual'",
    '56.5',
  )
  await db.query("select public.definir_objetivo('sem_caneta', 70, 64)")
  await esperaValor(
    'trocar objetivo muda o tema',
    "select public.meu_plano() -> 'tema' ->> 'chave'",
    'emagrecimento',
  )
  await db.query("select public.definir_objetivo('manter', 63, 50)")
  await esperaValor('manter usa o próprio peso como meta', campo('peso_meta::text'), '63.0')
  await esperaErro(
    'objetivo fora da lista é recusado',
    "select public.definir_objetivo('secar', 70, 60)",
    '22023',
  )
  await esperaErro(
    'peso absurdo é recusado',
    "select public.definir_objetivo('massa', 900, 60)",
    '22023',
  )
  await t.comoAluna(OUTRA)
  await esperaErro(
    'sem acesso não define objetivo',
    "select public.definir_objetivo('massa', 60, 64)",
    '42501',
  )
  await esperaValor('sem acesso o plano é vazio', 'select public.meu_plano()', null)
  await esperaValor('a outra aluna continua sem objetivo', campo('objetivo', OUTRA), null)
}

async function temas(t) {
  const { esperaValor } = t
  await t.comoAluna(ALUNA)
  await esperaValor(
    'no dia 1 todos os temas publicados estão abertos',
    "select bool_and((x ->> 'aberto')::boolean) from jsonb_array_elements(public.trilha_aluna() -> 'temas') x",
    true,
  )
  await t.comoAluna(OUTRA)
  await esperaValor(
    'sem acesso nenhum tema abre',
    'select coalesce(bool_or(public.tema_aberto(id)), false) from public.temas',
    false,
  )
}

async function trilhas(t) {
  const { esperaValor, db } = t
  const trilha = (o, campo) =>
    `select x -> 'tema' ->> '${campo}' from jsonb_array_elements(public.resumo_trilhas()) x where x ->> 'objetivo' = '${o}'`
  await t.comoAluna(ID(1))
  await esperaValor(
    'caneta usa Emagrecimento enquanto não tem tema',
    trilha('caneta', 'proprio'),
    'false',
  )
  await esperaValor('sem caneta já tem tema próprio', trilha('sem_caneta', 'proprio'), 'true')
  await t.comoDono()
  await db.exec(
    `insert into public.temas (titulo, publicado, objetivo, tipo) values ('Caneta', true, 'caneta', 'tema')`,
  )
  await t.comoAluna(ID(1))
  await esperaValor(
    'tema publicado com o objetivo vira a trilha dele',
    trilha('caneta', 'titulo'),
    'Caneta',
  )
  await t.comoAluna(ALUNA)
  await esperaValor('aluna não lê o resumo das trilhas', 'select public.resumo_trilhas()', null)
  await db.query("select public.definir_objetivo('caneta', 70, 64)")
  await esperaValor(
    'aluna da caneta recebe o tema da caneta',
    "select public.meu_plano() -> 'tema' ->> 'titulo'",
    'Caneta',
  )
}

async function detalhe(t) {
  const { esperaValor, db } = t
  await t.comoDono()
  await db.exec(`
    with tm as (select id from public.temas where titulo = 'Caneta')
    insert into public.etapas (tema_id, titulo, ordem, publicado) select id, 'Arrancada', 1, true from tm;
    insert into public.cardapios (tema_id, titulo, publicado)
      select id, 'Cardápio 1', true from public.temas where titulo = 'Caneta';
    insert into public.cardapios (tema_id, titulo, publicado)
      select id, 'Rascunho', false from public.temas where titulo = 'Caneta';
    insert into public.rotinas (tema_id, nome, nivel, local, publicado)
      select id, 'Rotina 3x', 'iniciante', 'academia', true from public.temas where titulo = 'Caneta'`)
  await t.comoAluna(ALUNA)
  const plano = (c) => `select public.meu_plano() ${c}`
  await esperaValor(
    'plano traz as etapas do tema',
    plano("-> 'etapas' -> 0 ->> 'titulo'"),
    'Arrancada',
  )
  await esperaValor(
    'plano traz 1 cardápio',
    plano("-> 'cardapios' -> 0 ->> 'titulo'"),
    'Cardápio 1',
  )
  await esperaValor(
    'plano conta só os publicados',
    "select jsonb_array_length(public.meu_plano() -> 'cardapios')",
    1,
  )
  await esperaValor('plano traz a rotina', plano("-> 'rotina' ->> 'nome'"), 'Rotina 3x')
  await esperaValor('plano traz a data do objetivo', plano("? 'objetivo_em'"), true)
}

async function grupo(t) {
  const { esperaValor, esperaErro, db } = t
  const LINK = 'https://chat.whatsapp.com/AbCdEfGhIj1234'
  await t.comoAluna(ID(1))
  await db.query(`update public.grupo_whatsapp set link = '${LINK}'`)
  await esperaErro(
    'link que não é de grupo do WhatsApp é recusado',
    "update public.grupo_whatsapp set link = 'https://golpe.com/x'",
    '23514',
  )
  await t.comoAluna(ALUNA)
  await esperaValor('aluna com acesso lê o link', 'select link from public.grupo_whatsapp', LINK)
  await db.query('update public.grupo_whatsapp set link = null')
  await esperaValor('aluna não troca o link', 'select link from public.grupo_whatsapp', LINK)
  await t.comoAluna(OUTRA)
  await esperaValor(
    'sem acesso não vê o link',
    'select count(*)::int from public.grupo_whatsapp',
    0,
  )
}

export async function testarObjetivoAluna() {
  const t = await criarBanco()
  await montar(t.db)
  await pedido(t)
  await aluna(t)
  await temas(t)
  await trilhas(t)
  await detalhe(t)
  await grupo(t)
  await t.comoDono()
  return t.fim('objetivo da aluna')
}
