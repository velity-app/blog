// Only the shared 404 document needs a browser-side translation.
{
  const html = document.documentElement
  const translation = document.getElementById('translation')
  if (translation) {
    const lang = new URLSearchParams(location.search).get('lang') ?? navigator.language.split('-')[0]
    if (lang === 'tr') {
      html.lang = lang
      for (const selector of ['.skip', 'header', 'main', 'footer'])
        document.querySelector(selector).replaceWith(translation.content.querySelector(selector))
      const main = document.querySelector('main')
      document.title = main.dataset.title
      document.querySelector('meta[name=description]').content = main.dataset.description
      document.querySelector('link[type="application/rss+xml"]').href = '/rss.tr.xml'
    }
  }
  const outline = document.querySelector('aside .outline')
  if (outline && matchMedia('(max-width:920px)').matches) outline.open = false
  const tabs = document.querySelector('.topics')
  if (tabs && tabs.scrollWidth > tabs.clientWidth) {
    const selected = tabs.querySelector('[aria-current]')
    tabs.scrollLeft =
      selected.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - selected.offsetWidth) / 2
  }
  html.classList.add('prepared')
}
