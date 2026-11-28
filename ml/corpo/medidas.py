"""Converte largura (foto de frente) e profundidade (foto de lado) em circunferência.

Base: ANSUR II, 1.986 mulheres medidas por especialistas (Exército dos EUA, dados públicos).
Cintura no umbigo e quadril na parte mais larga do bumbum, como na fita.
"""
import json
import math

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

t = pd.read_csv('dados/ansur_mulheres.csv', encoding='latin-1')


def elipse(a: pd.Series, b: pd.Series) -> pd.Series:
    """Perímetro da elipse (Ramanujan) com eixos a e b (larguras inteiras, em cm)."""
    a, b = a / 2, b / 2
    h = ((a - b) / (a + b)) ** 2
    return math.pi * (a + b) * (1 + 3 * h / (10 + np.sqrt(4 - 3 * h)))


rng = np.random.default_rng(1)
teste = rng.random(len(t)) < 0.2
modelos = {}
for nome, larg, prof, circ in [
    ('cintura', 'waistbreadth', 'waistdepth', 'waistcircumference'),
    ('quadril', 'hipbreadth', 'buttockdepth', 'buttockcircumference'),
]:
    x = pd.DataFrame({'elipse': elipse(t[larg] / 10, t[prof] / 10)})
    y = t[circ] / 10
    m = LinearRegression().fit(x[~teste], y[~teste])
    erro = np.abs(m.predict(x[teste]) - y[teste])
    so_elipse = np.abs(x.elipse[teste] - y[teste])
    print(f'{nome}: erro médio {erro.mean():.2f} cm (só a elipse: {so_elipse.mean():.2f} cm)')
    modelos[nome] = {'intercepto': float(m.intercept_), 'elipse': float(m.coef_[0])}

json.dump(modelos, open('modelo_medidas.json', 'w'), indent=2)
