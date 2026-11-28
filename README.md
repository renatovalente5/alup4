# Alup4 — site

Site da **Alup4** (@alu_p4, Paulo Pereira & Pereira – Alumínios, Lda.): caixilharia de alumínio e PVC em Figueiros, no
Cadaval — janelas, portas, portões, portas seccionadas, gradeamentos, pérgolas e escadotes de fruta, feitos na oficina
deles e montados por eles. O pedido de orçamento escreve o email e abre-o (a marca não tem telefone público).

- Pré-visualização: https://renatovalente5.github.io/alup4/ (noindex). Propostas de desenho, cada uma com o seu
  cabeçalho, rodapé, início e páginas (o conteúdo, o formulário e os textos legais são os mesmos):
  - A «Perfil» na raiz — branca, o azul do «ALU·P» e o vermelho do «4»; Schibsted Grotesk.
- Conteúdo: `content/marca.json` (com as fontes de cada facto), `content/servicos.json`, `content/obras.json`.
- Imagens: `media/` (fotografias verdadeiras das publicações e dos destaques, sem textos por cima nem placas com nomes)
  → `scripts/imagens.py` → `assets/img/`. Vídeos curtos dos reels em `assets/video/`.
- Marca: `assets/marca/` — o logótipo deles sem redesenhar (o fundo branco tirado do cartão final do reel do escadote)
  e o boneco do perfil nos ícones.

```sh
/usr/bin/python3 scripts/imagens.py   # versões web das fotografias e os cartões de partilha (só quando media/ muda)
sh scripts/construir.sh                # gera _site/ (local: node scripts/servir.mjs → http://127.0.0.1:8996)
node scripts/testar.mjs                # ligações, imagens, partilhas, noindex, emails, rodapé e as frases que a lei proíbe
```
