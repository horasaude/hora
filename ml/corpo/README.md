# Fórmulas da avaliação corporal

Treino das contas usadas em src/domain/medidasFoto.ts (CALIBRACAO) e supabase/functions/avaliar-corpo/gordura.ts.

- `nhanes.py`: junta os ciclos 2005-2018 do NHANES (CDC, domínio público) em mulheres com DXA.
- `gordura.py`: % de gordura por idade, peso, altura, cintura e braço; testa no ciclo 2017-2018. Gera modelo_gordura.json.
- `medidas.py`: ANSUR II (Exército dos EUA, mulheres): largura e profundidade viram circunferência. Gera modelo_medidas.json.

Dados em `dados/` (fora do Git). Baixar: arquivos BMX, DXX e DEMO dos ciclos D, G, H, I, J em
wwwn.cdc.gov/Nchs/Data/Nhanes/Public/<ano>/DataFiles/ e ANSUR_II_FEMALE_Public.csv em openlab.psu.edu/ansur2
(salvo como dados/ansur_mulheres.csv). Precisa de numpy, pandas e scikit-learn.
