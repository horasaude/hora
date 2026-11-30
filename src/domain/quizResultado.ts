// Resultado do quiz: a "trava" que mais pesa para a aluna e as aulas que valem para ela.
// Recebe as respostas como vieram do quiz (ids das opções). Sem React, para testar no Vitest.

type R = Record<string, string | string[] | number | undefined>

const tem = (r: R, campo: string, ...ids: string[]) => {
  const v = r[campo]
  return Array.isArray(v) ? ids.some((i) => v.includes(i)) : ids.includes(String(v))
}

export type Trava = { id: string; titulo: string; texto: string; nivel: number }

const TRAVAS: Array<Trava & { vale: (r: R) => boolean }> = [
  {
    id: 'pouca_comida',
    titulo: 'Pouca energia para o músculo',
    texto:
      'Seu corpo gasta rápido e o músculo não tem material para crescer. Comer o suficiente, na hora certa, destrava o ganho.',
    nivel: 88,
    vale: (r) => tem(r, 'objetivo', 'massa'),
  },
  {
    id: 'fome_emocional',
    titulo: 'Fome emocional',
    texto:
      'A vontade aparece nos momentos de cansaço e ansiedade, não por fome de verdade. Não é falta de força: é rotina sem estratégia.',
    nivel: 93,
    vale: (r) => tem(r, 'habitos', 'emocao', 'noite') || tem(r, 'impediu', 'fome'),
  },
  {
    id: 'sono',
    titulo: 'Sono curto',
    texto:
      'Dormir pouco aumenta a fome no dia seguinte e deixa o corpo segurar gordura. Ajustar o sono acelera todo o resto.',
    nivel: 86,
    vale: (r) => tem(r, 'sono', '5', '6'),
  },
  {
    id: 'cansaco',
    titulo: 'Corpo cansado e pouco hidratado',
    texto:
      'Energia baixa e pouca água deixam o metabolismo lento e a vontade de doce alta. Pequenos ajustes já mudam o seu dia.',
    nivel: 84,
    vale: (r) => tem(r, 'energia', 'baixa', 'oscila') && tem(r, 'agua', 'cafe', '2'),
  },
]

const CONSTANCIA: Trava = {
  id: 'constancia',
  titulo: 'Falta de constância',
  texto:
    'Você já sabe o que fazer, mas sozinha é difícil manter. Um plano claro e acompanhamento de perto seguram o ritmo.',
  nivel: 81,
}

/** A primeira trava que vale, na ordem de peso; sem nenhuma, constância. */
export function travaDe(r: R): Trava {
  const achada = TRAVAS.find((t) => t.vale(r))
  if (!achada) return CONSTANCIA
  return { id: achada.id, titulo: achada.titulo, texto: achada.texto, nivel: achada.nivel }
}

/** Aulas de tema que a aluna deve ver primeiro na biblioteca, pelas respostas. */
export function aulasRecomendadas(r: R): string[] {
  const aulas: string[] = []
  if (tem(r, 'objetivo', 'caneta')) aulas.push('Canetas emagrecedoras')
  if (tem(r, 'desejos', 'sono') || tem(r, 'sono', '5', '6')) aulas.push('Sono')
  if (tem(r, 'desejos', 'desinflamar')) aulas.push('Intestino')
  if (tem(r, 'idade', '40', '50') || tem(r, 'motivo_peso', 'menopausa')) aulas.push('Menopausa')
  if (tem(r, 'desejos', 'sanfona')) aulas.push('Composição corporal')
  return aulas.length ? aulas.slice(0, 3) : ['Composição corporal', 'Receitas']
}
