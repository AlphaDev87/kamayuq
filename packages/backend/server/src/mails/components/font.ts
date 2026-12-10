// Kamayuq (#22, #36): la guía de marca usa Alegreya en los mails. La fuente la sirve el
// mismo servidor (/fonts, desde packages/frontend/core/public/fonts), así que la dirección
// tiene que ser absoluta y se conoce recién al mandar el mail. Los clientes que no cargan
// fuentes web (Gmail, Outlook) usan la fuente del sistema de BasicTextStyle.
export function brandFontFaces(baseUrl: string) {
  const fonts = `${baseUrl.replace(/\/+$/, '')}/fonts`;
  return [
    ['normal', 'Alegreya-Variable.woff2'],
    ['italic', 'Alegreya-Italic-Variable.woff2'],
  ]
    .map(
      ([style, file]) =>
        `@font-face{font-family:'Alegreya';font-style:${style};font-weight:400 900;font-display:swap;src:url('${fonts}/${file}') format('woff2');}`
    )
    .join('');
}

/** Agrega las fuentes de la marca al <head> de un mail ya renderizado. */
export function withBrandFonts(html: string, baseUrl: string) {
  const style = `<style>${brandFontFaces(baseUrl)}</style>`;
  return html.includes('</head>')
    ? html.replace('</head>', `${style}</head>`)
    : html;
}
