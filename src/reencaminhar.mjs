// As MORADAS ANTIGAS que já saíram para fora, e para onde vão agora. É história, não conteúdo: não se deriva das
// páginas de hoje (isso criaria reencaminhamentos de moradas que nunca existiram).
//
// 28 nov 2026: o Paulo recebeu no Direct do Instagram os links da proposta B e da C (/propostas/b/ e /propostas/c/),
// cada uma com estas sete páginas. Desde 8 dez a C vive na raiz, sozinha, e a B já não se constrói: as páginas das duas
// vão para a página com o mesmo nome. O src/build.mjs escreve-os e o scripts/testar.mjs confere-os.
const PAGINAS = ['', 'servicos/', 'trabalhos/', 'sobre/', 'contactos/', 'termos/', 'privacidade/'];

export const REENCAMINHAR = Object.fromEntries(
  ['b', 'c'].flatMap((v) => PAGINAS.map((p) => [`/propostas/${v}/${p}`, `/${p}`])),
);

/** A página que reencaminha: uma morada só (a do <a>, que o script lê e a que junta o #obra=… de quem chega), e o
 *  refresh com a mesma, para quem não tem JavaScript. Marcada pelo «generator» para os testes a reconhecerem. */
export const paginaReencaminhar = (site, destino) => `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="redirect-stub">
<meta name="robots" content="noindex">
<title>Alup4</title>
<link rel="canonical" href="${site}${destino}">
<meta http-equiv="refresh" content="0; url=${destino}">
</head>
<body>
<p><a id="ir" href="${destino}">Alup4</a></p>
<script>location.replace(document.getElementById('ir').href + location.hash);</script>
</body>
</html>
`;
