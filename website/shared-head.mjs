// Link readers fetch the HTML without playing the films or running JavaScript.
const origin = 'https://builtbyhumans.jlech.chatgpt.site/'
const captions = {
  collection: 'The Empire State Building under construction, the Golden Gate Bridge and the Statue of Liberty in copper, with the Built by Humans arch.',
  'empire-state': 'Derricks above the steel frame of the Empire State Building at sunset.',
  'golden-gate': 'The unfinished roadway of the Golden Gate Bridge above the strait.',
  'statue-of-liberty': 'A close view of the Statue of Liberty’s copper face and raised arm above New York Harbor.',
  lift: 'An ironworker guides a suspended steel section into place on a Golden Gate Bridge tower.'
}

export function sharedHead(page, html) {
  const url = new URL(page === 'index.html' ? '/' : page, origin)
  const name = page.replace(/\.html$/, '')
  const card = Object.hasOwn(captions, name) ? name : 'collection'
  const image = new URL('share/'+card+'.jpg', origin)
  // Reuse the page’s encoded title and description in both card formats.
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1].replaceAll('"', '&quot;')
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  if (!title || !description) throw Error('Missing title or description for '+page)
  return `<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" sizes="96x96" href="favicon-96x96.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="built-by-humans-mark.svg">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
<link rel="stylesheet" href="wordmark.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Built by Humans">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${captions[card]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${captions[card]}">`
}
