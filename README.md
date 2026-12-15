# Alup4 — site

Site da **Alup4** (@alu_p4, Paulo Pereira & Pereira – Alumínios, Lda.): caixilharia de alumínio e PVC em Figueiros, no
Cadaval — janelas, portas, portões, portas seccionadas, gradeamentos, pérgolas e escadotes de fruta, feitos na oficina
deles e montados por eles. Telefone 918 742 693 (com a nota «Chamada para rede móvel nacional»), e o pedido de
orçamento escreve o email e abre-o.

- Endereço: https://alup4.pt (variável do repositório `SITE_URL`). O `scripts/endereco.mjs` explica as regras do endereço.
- Alojamento: desde 14 dez 2026 num Worker da Cloudflare só de ficheiros, `alup4-site`, na rota `alup4.pt/*`
  (`.github/workflows/publicar.yml`; antes o GitHub Pages).
- Google: no domínio o site abre-se aos motores de busca (`--final=sim`): `robots.txt` com o mapa do site,
  `sitemap.xml` das 5 páginas (datas do git), canonical, noindex só nas legais e na 404, os dados da empresa
  (schema.org, iguais aos da ficha do Google Maps: `content/marca.json`), o `BingSiteAuth.xml` e a chave do IndexNow
  (o workflow avisa o Bing das páginas mudadas depois de publicar). Sem `SITE_URL` é uma
  pré-visualização: noindex e `robots.txt` fechado. Títulos ≤ 60 letras e descrições ≤ 160 (o `testar.mjs` confere).
- Desenho: a proposta C «Medida» (cinzento-azulado muito claro, cabeçalho em cápsula a flutuar, faixa de 5 imagens,
  serviços em separadores; Host Grotesk), a que o Paulo escolheu a 6 dez 2026, na raiz e sozinha. A A «Perfil» e a
  B «Oficina» ficam no código (`src/a.mjs`, `src/b.mjs`) mas já não se constroem.
- Conteúdo: `content/marca.json` (com as fontes de cada facto), `content/servicos.json`, `content/obras.json` (os
  trabalhos: os das publicações do Instagram, com sítio e data, e os das fotografias que o Paulo mandou pelo WhatsApp,
  agrupadas por obra, sem sítio nem data). O texto do «Sobre nós» é o do Paulo, tal como o mandou.
- Imagens: `media/` (fotografias verdadeiras, sem textos por cima nem placas com nomes) → `scripts/imagens.py` →
  `assets/img/`. As do WhatsApp escolhem-se e recortam-se em `_cliente/ferramentas/fotos-whatsapp.py`. Vídeos curtos dos
  reels em `assets/video/`.
- Marca: `assets/marca/logo.svg` — o logótipo deles em vetor, decalcado cor a cor do cartão final do reel do escadote
  sem redesenhar (`_cliente/ferramentas/logo-vetor.py` e `marca.sh`); o boneco do mesmo vetor nos ícones.

```sh
/usr/bin/python3 scripts/imagens.py   # versões web das fotografias e os cartões de partilha (só quando media/ muda)
sh scripts/construir.sh                # gera _site/ (local: node scripts/servir.mjs → http://127.0.0.1:8996)
node scripts/testar.mjs                # ligações, imagens, partilhas, noindex, contactos, rodapé e as frases que a lei proíbe
sh scripts/construir.sh "" https://alup4.pt sim && FINAL=sim node scripts/testar.mjs _site "" https://alup4.pt   # o site final
node scripts/indexnow.mjs --todas --url=https://alup4.pt   # avisar o Bing de todas as páginas (à mão)
P=/ node _cliente/ferramentas/provar-a.mjs   # provas de interação no servidor local (orçamento, janela, filtros, menu)
```
