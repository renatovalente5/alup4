#!/bin/sh
# Constrói as três propostas num só site: A na raiz, B e C em /propostas/b/ e /propostas/c/
# (os ficheiros partilhados — letras, imagens, vídeos, CSS e JS — ficam só na A; a B e a C usam-nos de lá).
#   sh scripts/construir.sh                                       pré-visualização local (http://127.0.0.1:8996)
#   sh scripts/construir.sh /alup4 https://renatovalente5.github.io   o GitHub Pages
set -e
cd "$(dirname "$0")/.."
B="${1:-}"
S="${2:-http://127.0.0.1:8996}"
V="$(date +%s | tail -c 7)"
# A barrinha de baixo só mostra as propostas enviadas à marca. A 28 nov 2026 o Renato mandou enviar só a B e a C
# («Envia só a opção B e C»): a A continua construída na raiz (é lá que estão os ficheiros partilhados), mas não aparece
# na barrinha nem leva barrinha. Para a mostrar outra vez: P="{\"a\":\"$B\",\"b\":…}".
P="{\"b\":\"$B/propostas/b\",\"c\":\"$B/propostas/c\"}"
node src/build.mjs --variante=a --base="$B" --base-img="$B" --site="$S" --propostas="$P" --saida=_site --versao="$V"
[ -f src/b.mjs ] && node src/build.mjs --variante=b --base="$B/propostas/b" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/b --versao="$V"
[ -f src/c.mjs ] && node src/build.mjs --variante=c --base="$B/propostas/c" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/c --versao="$V"
true
