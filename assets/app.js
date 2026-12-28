import { t, card, pager, size, pagePath } from './catalog.js'
const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const lang = document.documentElement.lang,
  l = t(lang),
  home = l('/', '/en/')
const toast = $('#toast')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
// Leave fast navigations alone. A slow response gets a signal without delaying the click.
window.navigation?.addEventListener('navigate', (event) => {
  const url = new URL(event.destination.url)
  if (event.destination.sameDocument || url.origin !== location.origin || event.downloadRequest != null)
    return
  const root = document.documentElement
  const delay = setTimeout(() => root.classList.add('waiting'), 180)
  const stop = () => {
    clearTimeout(delay)
    root.classList.remove('waiting')
    removeEventListener('pageswap', stop)
    removeEventListener('pagehide', stop)
  }
  event.signal.addEventListener('abort', stop, { once: true })
  addEventListener('pageswap', stop, { once: true })
  addEventListener('pagehide', stop, { once: true })
})
let timer
function notify(text) {
  toast.textContent = text
  toast.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => (toast.hidden = true), 2300)
}
function read(key) {
  try {
    const entries = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(entries))
      return new Set(
        entries
          .filter((x) => typeof x === 'string')
          .map((x) => x.replace(/^\/posts\/|^\/|\/$/g, '')),
      )
  } catch {}
  return new Set()
}
function toggle(key, id) {
  const data = read(key)
  data.has(id) ? data.delete(id) : data.add(id)
  try {
    localStorage.setItem(key, JSON.stringify([...data]))
  } catch {
    notify(l('Bu cihazda kaydedilemiyor.', 'Storage unavailable on this device.'))
    return
  }
  if (key === 'blog-saved')
    notify(
      data.has(id)
        ? l('Yazı kaydedildi', 'Article saved')
        : l('Kaydedilenlerden çıkarıldı', 'Removed from saved'),
    )
  refresh()
}
function marks() {
  const saved = read('blog-saved')
  for (const button of all('[data-save]')) {
    const on = saved.has(button.dataset.save)
    button.setAttribute('aria-pressed', String(on))
    button.title = on ? l('Kaydedilenlerden çıkar', 'Remove from saved') : l('Kaydet', 'Save')
    button.setAttribute(
      'aria-label',
      button.title + ' · ' + button.getAttribute('aria-label').split(' · ').slice(1).join(' · '),
    )
  }
  const done = read('blog-done')
  for (const step of all('[data-step]')) step.classList.toggle('done', done.has(step.dataset.step))
  const complete = $('[data-done]')
  if (complete) {
    const on = done.has(complete.dataset.done)
    complete.setAttribute('aria-pressed', String(on))
    complete.querySelector('span').textContent = on
      ? l('Tamamlandı', 'Completed')
      : l('Adımı tamamla', 'Mark complete')
  }
  for (const track of all('.track')) {
    const start = track.querySelector('[data-start]')
    const steps = [...track.querySelectorAll('[data-step]')]
    const next = steps.find((a) => !a.classList.contains('done'))
    const count = steps.filter((a) => a.classList.contains('done')).length
    start.href = (next || steps[0]).href
    start.firstChild.textContent =
      (!next
        ? l('Yeniden oku', 'Read again')
        : count
          ? l('Devam et', 'Continue')
          : l('Seriye başla', 'Start series')) + ' '
    track.querySelector('small').textContent = count + ' / ' + steps.length
  }
}
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]')
  if (
    link?.href === location.href &&
    !link.hash && !link.target && !link.hasAttribute('download') &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
    event.button === 0 && !event.defaultPrevented
  ) {
    event.preventDefault()
    window.scrollTo({ top: 0 })
    return
  }
  const button = event.target.closest('button')
  const icon = button?.querySelector('svg')
  if (icon && motion.matches) {
    icon.getAnimations().find((a) => a.id === 'press')?.cancel()
    icon.animate(
      [{ scale: '0.88' }, { scale: '1' }],
      { id: 'press', duration: 180, easing: 'ease-out' },
    )
  }
  const mark = event.target.closest('[data-save],[data-done]')
  if (mark)
    toggle(mark.dataset.save ? 'blog-saved' : 'blog-done', mark.dataset.save || mark.dataset.done)
})
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    notify(l('Kopyalandı', 'Copied'))
  } catch {
    notify(l('Kopyalanamadı. Tarayıcı iznini kontrol et.', 'Check your clipboard permissions.'))
  }
}
if ($('#copy')) $('#copy').onclick = () => copy(location.href)
for (const button of all('.prose pre button')) {
  button.onclick = () => copy(button.parentElement.querySelector('code').textContent)
  button.disabled = false
}
const post = $('.post')
if (post) {
  const headings = all('.desktop-toc a').map((link) => [
    link,
    document.getElementById(link.hash.slice(1)),
  ])
  const outline = $('aside details:not(.mobile-toc)')
  const revealStep = () => {
    const current = outline?.querySelector('[aria-current]')
    if (!current || !outline.open) return
    const offset = current.getBoundingClientRect().top - outline.getBoundingClientRect().top
    if (offset > outline.clientHeight - 60) outline.scrollTop += offset - outline.clientHeight / 2
  }
  outline?.addEventListener('toggle', revealStep)
  revealStep()
  $('.step-label a')?.addEventListener('click', () => (outline.open = true))
  // Finish collapsing before the browser calculates the fragment scroll position.
  const toc = $('.mobile-toc')
  toc?.querySelector('nav').addEventListener('click', () => {
    toc.classList.add('jumping')
    toc.open = false
    requestAnimationFrame(() => toc.classList.remove('jumping'))
  })
  let current
  function position() {
    const rect = post.getBoundingClientRect()
    const active = headings.findLast(([, el]) => el.getBoundingClientRect().top <= 100)
    $('#progress').style.transform =
      'scaleX(' +
      Math.max(0, Math.min(1, scrollY / Math.max(1, scrollY + rect.bottom - innerHeight))) +
      ')'
    if (active === current) return
    current?.[0].classList.remove('current')
    active?.[0].classList.add('current')
    current = active
  }
  addEventListener('scroll', position, { passive: true })
  addEventListener('resize', position)
  position()
}
const input = $('input[type=search]'),
  sort = $('select'),
  library = $('.library')
const params = new URLSearchParams(location.search)
const savedOnly = params.has('kayitli')
const normalize = (value) =>
  value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
let pending
function load() {
  pending ??= fetch(home + 'search.json')
    .then((r) => {
      if (!r.ok) throw Error()
      return r.json()
    })
    .catch(() => {
      pending = null
      notify(l('Dizin yüklenemedi. Tekrar dene.', 'Could not load the index. Try again.'))
    })
  return pending
}
// Keep decoded images and focus when consecutive queries return the same cards.
function showCards(items, previousTop) {
  const grid = $('.grid')
  const cards = new Map([...grid.children].map((el) => [el.dataset.path, el]))
  const paths = new Set(items.map((item) => item.path))
  const order = [...cards.keys()]
  const changed = cards.size !== items.length || items.some((p, i) => order[i] !== p.path)
  for (const [path, el] of cards) if (!paths.has(path)) el.remove()
  items.forEach((item, i) => {
    const el = cards.get(item.path)
    const next = grid.children[i]
    if (el) {
      if (el !== next) grid.insertBefore(el, next ?? null)
    } else if (next) next.insertAdjacentHTML('beforebegin', card(item, i))
    else grid.insertAdjacentHTML('beforeend', card(item, i))
  })
  // Only animate an actual result change. Keep the search field and toolbar live.
  if (previousTop != null && items.length) {
    const offset = previousTop - grid.offsetTop
    if (!changed && !offset) return
    grid.getAnimations().find((a) => a.id === 'results')?.cancel()
    const y = Math.abs(offset) > 100 ? 4 : offset || 4
    grid.animate(
      [{ opacity: changed ? 0.55 : 1, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
      { id: 'results', duration: 160, easing: 'ease-out' },
    )
  }
}
async function filter(reset = false) {
  const { topic, base } = library.dataset
  const query = input.value.trim()
  if (query) params.set('q', query)
  else params.delete('q')
  if (sort.value === 'new') params.delete('s')
  else params.set('s', sort.value)
  if (reset) params.delete('p')
  const active = query || savedOnly || sort.value !== 'new'
  const countPage = Number(params.get('p')) || 1
  const filteredUrl = (i) => {
    const copy = new URLSearchParams(params)
    if (i > 1) copy.set('p', i)
    else copy.delete('p')
    return base + (copy.size ? '?' + copy : '')
  }
  if (!active && !reset) {
    document.documentElement.classList.remove('filtering')
    return
  }
  const request = filteredUrl(countPage)
  history.replaceState(null, '', request)
  const language = $('#language')
  if (language) {
    const link = new URL(language.href)
    link.pathname = link.pathname.replace(/\/(sayfa|page)\/\d+\/$/, '/')
    link.search = params.toString()
    language.href = link
  }
  for (const link of all('[data-filter]')) {
    const url = new URL(link.href)
    url.search = params.toString()
    url.searchParams.delete('p')
    link.href = url
  }
  const index = await load()
  const animate = motion.matches && !document.activeViewTransition &&
    !document.documentElement.classList.contains('filtering')
  document.documentElement.classList.remove('filtering')
  if (!index || location.pathname + location.search !== request) return
  const saved = read('blog-saved')
  const words = normalize(query).split(/\s+/)
  const list = index.filter(
    (p) =>
      (!savedOnly || saved.has(p.id)) &&
      (!topic || topic === p.topic) &&
      words.every((w) => p.search.includes(w)),
  )
  if (sort.value === 'old') list.reverse()
  if (sort.value === 'az') list.sort((a, b) => a.title.localeCompare(b.title, lang))
  const total = Math.ceil(list.length / size)
  const current = Math.max(1, Math.min(total, Math.floor(countPage)))
  history.replaceState(null, '', filteredUrl(current))
  const previousTop = animate ? $('.grid').offsetTop : null
  $('.pager').innerHTML = pager(
    lang,
    current,
    total,
    active ? filteredUrl : (i) => pagePath(base, i, lang),
  )
  $('.results').hidden = !active
  $('.results span').textContent =
    (savedOnly ? l('Kaydedilenler', 'Saved') + ' · ' : '') +
    list.length +
    l(' yazı', list.length === 1 ? ' article' : ' articles')
  $('.empty').hidden = list.length !== 0
  const empty = savedOnly && !index.some((p) => saved.has(p.id))
  $('.empty h2').textContent = empty
    ? l('Henüz bir yazı kaydetmedin', 'No saved articles yet')
    : l('Yazı bulunamadı', 'No matches')
  $('.empty p').textContent = empty
    ? l(
        'Yer imi simgesiyle okuma listeni oluştur.',
        'Use the bookmark icon to build a reading list.',
      )
    : l('Başka bir konu veya anahtar kelime dene.', 'Try a different topic or keyword.')
  for (const track of all('.track')) track.hidden = !!active
  showCards(list.slice((current - 1) * size, current * size), previousTop)
  marks()
}
if (input) {
  const oldTopic = all('[data-filter]').find((a) => a.dataset.filter === params.get('konu'))
  if (oldTopic) {
    params.delete('konu')
    location.replace(oldTopic.pathname + (params.size ? '?' + params : ''))
  }
  if (savedOnly) {
    $('#saved').classList.add('active')
    $('#saved').href = home
  }
  input.value = params.get('q') ?? ''
  if (['az', 'old'].includes(params.get('s'))) sort.value = params.get('s')
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = 'Ctrl K'
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      input.focus()
      input.select()
    }
  })
  input.onfocus = load
  input.oninput = sort.onchange = () => filter(true)
  input.form.onsubmit = (event) => {
    event.preventDefault()
    filter(true)
    library.scrollIntoView()
  }
}
function refresh() {
  marks()
  if (input) filter()
}
refresh()
addEventListener('pageshow', (event) => {
  if (event.persisted) refresh()
})
addEventListener('storage', refresh)
