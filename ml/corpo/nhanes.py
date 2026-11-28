"""Junta os ciclos do NHANES (mulheres adultas com DXA válido) num CSV só."""
import pandas as pd

CICLOS = 'DGHIJ'
dados = []
for c in CICLOS:
    b = pd.read_sas(f'dados/BMX_{c}.xpt')
    d = pd.read_sas(f'dados/DXX_{c}.xpt')
    g = pd.read_sas(f'dados/DEMO_{c}.xpt')[['SEQN', 'RIAGENDR', 'RIDAGEYR', 'RIDRETH1']]
    if '_MULT_' in d.columns:
        d = d.groupby('SEQN', as_index=False)['DXDTOPF'].mean()
    else:
        d = d[['SEQN', 'DXDTOPF']]
    t = g.merge(b, on='SEQN').merge(d, on='SEQN')
    t['ciclo'] = c
    dados.append(t)

t = pd.concat(dados, ignore_index=True)
t = t[(t.RIAGENDR == 2) & (t.RIDAGEYR >= 18)]
t = t.dropna(subset=['DXDTOPF', 'BMXWT', 'BMXHT', 'BMXWAIST', 'BMXARMC'])
cols = {
    'RIDAGEYR': 'idade', 'BMXWT': 'peso', 'BMXHT': 'altura', 'BMXWAIST': 'cintura',
    'BMXARMC': 'braco', 'BMXTHICR': 'coxa', 'BMXCALF': 'panturrilha', 'BMXHIP': 'quadril',
    'DXDTOPF': 'gordura', 'RIDRETH1': 'etnia',
}
t = t.rename(columns=cols)[list(cols.values()) + ['ciclo']]
t.to_csv('dados/nhanes_mulheres.csv', index=False)
print(len(t), 'mulheres;', t.groupby('ciclo').size().to_dict())
print('idade', t.idade.min(), '-', t.idade.max(), '| gordura média', round(t.gordura.mean(), 1))
