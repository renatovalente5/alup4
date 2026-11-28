#!/usr/bin/env python3
"""As imagens do site da Alup4 em versões para a web (correr à mão quando mudar alguma coisa em media/).

Lê   media/*.jpg (recortes das publicações e dos destaques; os video-*.jpg são os cartazes dos vídeos)
Escreve assets/img/<nome>-<largura>.webp (+ <nome>-<largura>.jpg da maior, para partilhas) e content/imagens.json
        assets/marca/partilha-{a,b,c}.jpg (o logótipo ao centro, 1200x630, no fundo de cada proposta, nunca aumentado)

    /usr/bin/python3 scripts/imagens.py
"""
import json, os, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageOps, ImageDraw

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SAIDA = os.path.join(RAIZ, 'assets', 'img')
LARGURAS = [400, 720, 1080, 1440]
os.makedirs(SAIDA, exist_ok=True)
for f in os.listdir(SAIDA):
    os.remove(os.path.join(SAIDA, f))
manifesto = {}

d = os.path.join(RAIZ, 'media')
for f in sorted(os.listdir(d)):
    if not f.lower().endswith('.jpg') or os.path.isdir(os.path.join(d, f)):
        continue
    nome = f[:-4]
    im = ImageOps.exif_transpose(Image.open(os.path.join(d, f))).convert('RGB')
    ws = [w for w in LARGURAS if w < im.width - 40] + [im.width]
    for w in ws:
        h = round(im.height * w / im.width)
        r = im if w == im.width else im.resize((w, h), Image.LANCZOS)
        r.save(os.path.join(SAIDA, f'{nome}-{w}.webp'), 'WEBP', quality=80, method=6)
    r.save(os.path.join(SAIDA, f'{nome}-{ws[-1]}.jpg'), 'JPEG', quality=84, optimize=True, progressive=True)
    manifesto[nome] = {'w': im.width, 'h': im.height, 'larguras': ws}
    print(f'{nome:22s} {im.size}  {ws}')

json.dump(manifesto, open(os.path.join(RAIZ, 'content', 'imagens.json'), 'w'), indent=1, ensure_ascii=False)

# Cartões de partilha: o logótipo inteiro («ALU·P4» e o boneco) ao centro (media/marca/logo.png, 760 px, desenhado do
# vetor pelo _cliente/ferramentas/marca.sh).
M = os.path.join(RAIZ, 'assets', 'marca')
logo = Image.open(os.path.join(RAIZ, 'media', 'marca', 'logo.png')).convert('RGBA')

def cartao(fundo):
    c = Image.new('RGB', (1200, 630), fundo)
    c.paste(logo, ((1200 - logo.width) // 2, (630 - logo.height) // 2), logo)
    return c

cartao((255, 255, 255)).save(os.path.join(M, 'partilha-a.jpg'), 'JPEG', quality=90, subsampling=0, optimize=True)
cartao((243, 241, 236)).save(os.path.join(M, 'partilha-b.jpg'), 'JPEG', quality=90, subsampling=0, optimize=True)
cartao((246, 248, 251)).save(os.path.join(M, 'partilha-c.jpg'), 'JPEG', quality=90, subsampling=0, optimize=True)
print('partilhas ok')
