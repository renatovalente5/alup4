#!/bin/sh
# Constrói o site da Alup4 em _site/: a proposta C «Medida», a que o Paulo escolheu a 6 dez 2026 («gostei mais do 2»),
# na raiz e sozinha (sem a barrinha das propostas). A A «Perfil» e a B «Oficina» ficam no código (src/a.mjs, b.mjs),
# mas já não se constroem.
#   sh scripts/construir.sh                              pré-visualização local (http://127.0.0.1:8996)
#   sh scripts/construir.sh "" https://alup4.pt sim      o domínio, aberto ao Google (o workflow tira os três do
#                                                        scripts/endereco.mjs); sem o «sim», noindex
#   sh scripts/construir.sh /alup4 https://renatovalente5.github.io   o GitHub Pages sem domínio
set -e
cd "$(dirname "$0")/.."
B="${1:-}"
S="${2:-http://127.0.0.1:8996}"
F="${3:-nao}"
V="$(date +%s | tail -c 7)"
node src/build.mjs --variante=c --base="$B" --base-img="$B" --site="$S" --saida=_site --versao="$V" --final="$F"
