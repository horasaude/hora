// Percentual de gordura pela fórmula treinada no NHANES (DXA de 7.791 mulheres, ml/corpo/gordura.py).
// Teste em mulheres fora do treino: erro médio de 2,8 pontos em relação ao DXA.
// O DXA dá mais gordura que a bioimpedância: comparado com uma InBody (01/12/2026, com medidas
// conferidas na fita), a fórmula deu 8 pontos a mais. Ajuste provisório até ter mais casos.
const AJUSTE_BIOIMPEDANCIA = -8

type Entrada = { peso: number; altura_cm: number; idade: number; cintura: number; braco: number }

const MODELO = {
  intercepto: 48.99956,
  idade: 0.0283847,
  imc: 0.0996212,
  log_imc: 10.7558117,
  rce: -33.8017929,
  altura_cintura: -17.7554098,
  braco_altura: 9.6378126,
  peso: -0.0121986,
}

export function percentualGordura(e: Entrada): number {
  const imc = e.peso / (e.altura_cm / 100) ** 2
  const m = MODELO
  const pct =
    m.intercepto +
    m.idade * e.idade +
    m.imc * imc +
    m.log_imc * Math.log(imc) +
    m.rce * (e.cintura / e.altura_cm) +
    m.altura_cintura * (e.altura_cm / e.cintura) +
    m.braco_altura * (e.braco / e.altura_cm) +
    m.peso * e.peso +
    AJUSTE_BIOIMPEDANCIA
  return Math.round(Math.min(60, Math.max(8, pct)) * 10) / 10
}
