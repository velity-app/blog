// Inlined after the page markup to apply preferences without waiting for the app bundle.
{
  const html = document.documentElement
  const translation = document.getElementById('translation')
  const frames = ['.skip', 'header', 'main', 'footer']
  const en = document.createElement('template')
  if (translation) {
    for (const selector of frames)
      en.content.append(document.querySelector(selector).cloneNode(true))
  }
  function preparePage() {
    const outline = document.querySelector('aside .outline')
    if (outline && matchMedia('(max-width:920px)').matches) outline.open = false
    const tabs = document.querySelector('.topics')
    if (tabs && tabs.scrollWidth > tabs.clientWidth) {
      const selected = tabs.querySelector('[aria-current]')
      tabs.scrollLeft =
        selected.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - selected.offsetWidth) / 2
    }
  }
  window.renderLanguage = (lang) => {
    const template = lang === 'tr' ? translation : en
    const copy = template.content.cloneNode(true)
    const main = copy.querySelector('main')
    html.lang = lang
    document.title = main.dataset.title
    document.querySelector('meta[name=description]').content = main.dataset.description
    document.querySelector('link[type="application/rss+xml"]').href =
      lang === 'tr' ? '/rss.tr.xml' : '/rss.xml'
    for (const selector of frames)
      document.querySelector(selector).replaceWith(copy.querySelector(selector))
    html.classList.remove('translating')
    preparePage()
  }
  if (html.lang === 'tr') window.renderLanguage('tr')
  else preparePage()
  html.classList.add('prepared')
}
