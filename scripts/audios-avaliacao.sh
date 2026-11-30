#!/bin/bash
# Gera as falas da câmera da avaliação corporal (voz Luciana do macOS) em public/audio/avaliacao.
# Rodar de novo quando mudar alguma fala. Uso: bash scripts/audios-avaliacao.sh
set -e
DEST="$(dirname "$0")/../public/audio/avaliacao"
mkdir -p "$DEST"
TMP=$(mktemp -d)
while IFS='|' read -r id texto; do
  [ -z "$id" ] && continue
  say -v Luciana -r 175 -o "$TMP/$id.aiff" "$texto"
  ffmpeg -v error -y -i "$TMP/$id.aiff" -ac 1 -ar 22050 -b:a 48k "$DEST/$id.mp3"
done <<'FALAS'
teste|Teste de áudio. Se você está me ouvindo, toque em Já ouvi.
nivel|Deixe o celular em pé e reto, até a linha ficar entre as marcas.
nivel_ok|Celular nivelado.
contagem|Você tem dez segundos para se posicionar.
n3|Três.
n2|Dois.
n1|Um.
intro_frente|Pose de frente. Afaste os braços do tronco, sem levantar até o ombro, e afaste as pernas.
intro_lado|Agora a pose de lado. Vire o lado direito para a câmera, junte as pernas e levante só o braço direito, na altura do ombro.
escaneando|Escaneando seu corpo. Fique parada.
foto|Pronto, foto tirada.
fim|Prontinho. Agora é só aguardar o resultado.
sem_pessoa|Posicione-se em frente à câmera.
corpo_inteiro|Afaste-se até aparecer da cabeça aos pés.
longe|Chegue um pouco mais perto.
nao_frente|Fique de frente para a câmera.
nao_lado|Vire o lado direito para a câmera.
bracos|Afaste os braços do corpo.
pernas|Afaste as pernas.
braco_lado|Estique o braço direito para a frente, na altura do ombro.
FALAS
rm -rf "$TMP"
