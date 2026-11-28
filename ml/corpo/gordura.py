"""Treina o % de gordura (DXA) a partir de idade, peso, altura e medidas.

Teste justo: o ciclo 2017-2018 (J) fica de fora do treino.
Compara a RFM publicada, uma regressão linear (fácil de levar para o app) e um GBM.
"""
import json

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression

t = pd.read_csv('dados/nhanes_mulheres.csv')
t = t[(t.idade <= 65)]


def atributos(d: pd.DataFrame) -> pd.DataFrame:
    h = d.altura / 100
    return pd.DataFrame({
        'idade': d.idade,
        'imc': d.peso / h**2,
        'log_imc': np.log(d.peso / h**2),
        'rce': d.cintura / d.altura,
        'altura_cintura': d.altura / d.cintura,
        'braco_altura': d.braco / d.altura,
        'peso': d.peso,
    })


treino, teste = t[t.ciclo != 'J'], t[t.ciclo == 'J']
mae = lambda p: round(float(np.mean(np.abs(p - teste.gordura))), 2)
desvio = lambda p: round(float(np.std(p - teste.gordura)), 2)

rfm = 76 - 20 * teste.altura / teste.cintura
print('RFM publicada        erro médio', mae(rfm), '| viés', round(float(np.mean(rfm - teste.gordura)), 2))

lin = LinearRegression().fit(atributos(treino), treino.gordura)
p_lin = lin.predict(atributos(teste))
print('Linear (nossa)       erro médio', mae(p_lin), '| desvio', desvio(p_lin))

gbm = HistGradientBoostingRegressor(max_iter=300, learning_rate=0.05, max_leaf_nodes=15, random_state=1)
gbm.fit(atributos(treino), treino.gordura)
print('GBM                  erro médio', mae(gbm.predict(atributos(teste))))

so_peso = LinearRegression().fit(atributos(treino)[['idade', 'imc', 'log_imc']], treino.gordura)
print('Só idade/peso/altura erro médio', mae(so_peso.predict(atributos(teste)[['idade', 'imc', 'log_imc']])))

for nome, f in [('18-39', teste.idade < 40), ('40-65', teste.idade >= 40)]:
    print(f'  faixa {nome}: erro médio', round(float(np.mean(np.abs(p_lin[f.values] - teste.gordura[f]))), 2))
hisp = teste.etnia.isin([1, 2]).values
print('  hispânicas (mais perto da brasileira):', round(float(np.mean(np.abs(p_lin[hisp] - teste.gordura[hisp]))), 2))

json.dump(
    {'intercepto': lin.intercept_, 'pesos': dict(zip(atributos(teste).columns, lin.coef_))},
    open('modelo_gordura.json', 'w'), indent=2,
)
