import { criarBanco } from './harness.mjs'
import { ID, montar } from './pagamentos.test.mjs'

const ALUNA = ID(2)
const MADRINHA = ID(3)
const PIX = ID(101)
const OUTRO = ID(401)
const fone = (id) => `select phone from auth.users where id = '${id}'`

async function formato(t) {
  const { esperaValor } = t
  const e164 = (n) => `select public.celular_e164('${n}')`
  await esperaValor('celular com DDD ganha o 55', e164('(11) 99999-8888'), '5511999998888')
  await esperaValor('celular antigo sem o 9 ganha o 9', e164('3499998888'), '5534999998888')
  await esperaValor('já com 55 fica igual', e164('+55 11 99999-8888'), '5511999998888')
  await esperaValor('fixo não serve para o código', e164('1132345678'), null)
  await esperaValor('número curto não serve', e164('99998888'), null)
}

async function aprovacao(t) {
  const { esperaValor, db } = t
  await t.comoServico()
  await db.query(`select public.aprovar_pedido('${PIX}', '${ALUNA}', now())`)
  await t.comoDono()
  await esperaValor(
    'pagamento aprovado liga o WhatsApp do pedido à conta',
    fone(ALUNA),
    '5511999998888',
  )
  await db.exec(`
    insert into public.pedidos (id, nome, email, cpf, whatsapp, plano, valor_centavos, oferta, meses_acesso)
    values ('${OUTRO}', 'Maria Lima', 'ma@t.com', '52998224725', '11999998888', 'pix', 100, false, 12)`)
  await t.comoServico()
  await db.query(`select public.aprovar_pedido('${OUTRO}', '${MADRINHA}', now())`)
  await t.comoDono()
  await esperaValor('número já usado por outra conta não é tomado', fone(MADRINHA), null)
  await db.exec(`update auth.users set phone = '5534988887777' where id = '${MADRINHA}'`)
  await esperaValor(
    'telefone que a conta já tem não é trocado',
    `select public.ligar_telefone('${MADRINHA}', '34911112222')`,
    false,
  )
}

async function permissao(t) {
  const { esperaErro } = t
  await t.comoAluna(ALUNA)
  await esperaErro(
    'aluna não liga telefone em conta nenhuma',
    `select public.ligar_telefone('${ALUNA}', '11988887777')`,
    '42501',
  )
}

export async function testarEntrarWhatsapp() {
  const t = await criarBanco()
  await montar(t.db)
  await formato(t)
  await aprovacao(t)
  await permissao(t)
  await t.comoDono()
  return t.fim('entrar pelo WhatsApp')
}
