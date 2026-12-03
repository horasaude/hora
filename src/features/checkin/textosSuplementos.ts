// Textos da suplementação em Seu dia.

export const SUPLEMENTOS = [
  { id: 'whey', nome: 'Whey protein' },
  { id: 'creatina', nome: 'Creatina' },
  { id: 'multivitaminico', nome: 'Multivitamínico' },
  { id: 'omega3', nome: 'Ômega 3' },
  { id: 'vitamina_d', nome: 'Vitamina D' },
  { id: 'colageno', nome: 'Colágeno' },
  { id: 'magnesio', nome: 'Magnésio' },
  { id: 'outro', nome: 'Outro' },
] as const

export const ts = {
  titulo: 'Suplementação',
  pergunta: 'Qual suplemento você tomou hoje?',
  vale: (p: number) => `Marque o que você usa e ganhe ${p} pontos por dia`,
  salvar: 'Marcar suplementação',
  atualizar: 'Atualizar',
  feito: 'Suplementação marcada hoje',
  ganhou: (p: number) => (p > 0 ? `+${p} pontos` : 'Atualizado'),
  falta: 'Marque pelo menos um suplemento.',
  erro: 'Não deu certo agora. Tente de novo.',
  erroCarregar: 'Não conseguimos carregar sua suplementação.',
  tentar: 'Tentar de novo',
  consulta: 'Quer uma suplementação pensada para você? Agende uma consulta',
}
