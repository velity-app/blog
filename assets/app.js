const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const params = new URLSearchParams(location.search)
const savedOnly = params.has('kayitli')
const saved = new Set()
const toast = $('#toast')
let timer
function notify(message) {
  toast.textContent = message
  toast.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => (toast.hidden = true), 2300)
}

function theme() {
  const dark = document.documentElement.classList.contains('dark')
  $('#theme').title = dark ? 'Açık tema' : 'Koyu tema'
  $('#theme').setAttribute('aria-label', $('#theme').title)
}
theme()
$('#theme').onclick = () => {
  const dark = document.documentElement.classList.toggle('dark')
  theme()
  try {
    localStorage.setItem('guide-theme', dark ? 'dark' : 'light')
  } catch {}
}

const marks = all('[data-save]')
function readSaved() {
  try {
    const paths = JSON.parse(localStorage.getItem('guide-saved') ?? '[]')
    saved.clear()
    if (Array.isArray(paths)) paths.forEach((path) => saved.add(path))
  } catch {}
  marks.forEach(updateMark)
}
function updateMark(button) {
  const on = saved.has(button.dataset.save)
  button.setAttribute('aria-pressed', String(on))
  button.title = on ? 'Kaydedilenlerden çıkar' : 'Kaydet'
  button.setAttribute(
    'aria-label',
    button.title + ' · ' + button.getAttribute('aria-label').split(' · ').slice(1).join(' · '),
  )
}
marks.forEach(
  (button) =>
    (button.onclick = () => {
      const path = button.dataset.save
      readSaved()
      saved.has(path) ? saved.delete(path) : saved.add(path)
      try {
        localStorage.setItem('guide-saved', JSON.stringify([...saved]))
      } catch {
        notify('Tarayıcı bu cihazda kaydetmeye izin vermiyor.')
        readSaved()
        return
      }
      updateMark(button)
      notify(saved.has(path) ? 'Rehber kaydedildi' : 'Kaydedilenlerden çıkarıldı')
      if (savedOnly) filter()
    }),
)

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    notify('Kopyalandı')
  } catch {
    notify('Kopyalanamadı. Tarayıcı iznini kontrol et.')
  }
}
if ($('#copy')) $('#copy').onclick = () => copy(location.href)
for (const pre of all('.prose pre')) {
  const button = document.createElement('button')
  button.textContent = 'Kopyala'
  button.onclick = () => copy(pre.querySelector('code').textContent)
  pre.prepend(button)
}

const input = $('input[type=search]')
const cards = all('.library .card')
const filters = all('[data-filter]')
const sort = $('.sort select')
let topic = filters.find((b) => b.dataset.filter === params.get('konu'))?.dataset.filter || ''
const normalize = (value) =>
  value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
let index, loading
function loadIndex() {
  if (loading || index) return
  loading = fetch('/search.json')
    .then((r) => r.json())
    .then((data) => {
      index = data
      filter()
    })
    .catch(() => {
      loading = null
      notify('Tam metin yüklenemedi. Başlık ve özette aranıyor.')
    })
}
function filter() {
  if (!input) return
  const query = input.value.trim()
  const words = normalize(query).split(/\s+/)
  if (query) loadIndex()
  let count = 0
  for (const card of cards) {
    const { path, topic: category } = card.dataset
    const text = index?.[path] ?? normalize(card.textContent)
    card.hidden =
      (savedOnly && !saved.has(path)) ||
      (topic && topic !== category) ||
      !words.every((w) => text.includes(w))
    if (!card.hidden) count++
  }
  filters.forEach((b) => b.setAttribute('aria-pressed', String(topic === b.dataset.filter)))
  $('.results').hidden = !(savedOnly || topic || query)
  $('.results span').textContent = (savedOnly ? 'Kaydedilenler · ' : '') + count + ' rehber'
  $('.empty').hidden = !!count
  const noSaved = savedOnly && !cards.some((c) => saved.has(c.dataset.path))
  $('.empty h2').textContent = noSaved ? 'Henüz bir rehber kaydetmedin' : 'Rehber bulunamadı'
  $('.empty p').textContent = noSaved
    ? 'Yer imi simgesine dokunarak bu cihazda bir okuma listesi oluştur.'
    : 'Başka bir konu veya anahtar kelime dene.'
  for (const [key, value] of Object.entries({
    q: query,
    konu: topic,
    s: sort.value === 'new' ? '' : sort.value,
  })) {
    value ? params.set(key, value) : params.delete(key)
  }
  history.replaceState(null, '', params.size ? '/?' + params : '/')
}
function order() {
  const ordered = [...cards]
  if (sort.value === 'old') ordered.reverse()
  if (sort.value === 'az')
    ordered.sort((a, b) =>
      a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent, 'tr'),
    )
  $('.grid').append(...ordered)
  filter()
}
if (input) {
  if (savedOnly) {
    $('#saved').classList.add('active')
    $('#saved').href = '/'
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
  input.onfocus = loadIndex
  input.oninput = filter
  input.form.onsubmit = (event) => {
    event.preventDefault()
    filter()
    $('.library').scrollIntoView()
  }
  filters.forEach(
    (b) =>
      (b.onclick = () => {
        topic = b.dataset.filter
        filter()
      }),
  )
  sort.onchange = order
  for (const button of all('.results button,.empty button')) button.onclick = () => location.assign('/')
}
function refresh() {
  readSaved()
  filter()
}
readSaved()
if (input) order()
window.addEventListener('pageshow', refresh)
window.addEventListener('storage', refresh)
