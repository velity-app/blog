import { t, card, pager, size, pagePath, localized } from './catalog.js'
const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
// Warm the HTTP cache without intercepting clicks or entering Cloudflare's speculative request path.
function warmLinks() {
  if (/\bVelityBlog\/(en|tr)\b/.test(navigator.userAgent)) return
  const warmed = new Set()
  async function warm(link) {
    const connection = navigator.connection
    if (connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)) return
    const { origin, pathname, search } = link
    if (
      document.hidden || !link.isConnected || link.hasAttribute('download') || link.target ||
      origin !== location.origin || search || pathname === location.pathname ||
      !/-(en|tr)\/$/.test(pathname) || warmed.has(pathname) || warmed.size >= 4
    ) return
    warmed.add(pathname)
    try {
      const response = await fetch(pathname, { priority: 'low', mode: 'same-origin', redirect: 'error' })
      if (response.ok) await response.arrayBuffer()
    } catch {
      // A failed warm-up never affects normal navigation.
    }
  }

  let timer
  function cancel() {
    clearTimeout(timer)
  }
  function prepare(event) {
    const link = event.target.closest('a[href]')
    if (!link || link.contains(event.relatedTarget) || event.pointerType === 'touch') return
    cancel()
    timer = setTimeout(() => warm(link), 120)
  }
  function leave(event) {
    const link = event.target.closest('a[href]')
    if (link && !link.contains(event.relatedTarget)) cancel()
  }
  document.addEventListener('pointerover', prepare)
  document.addEventListener('pointerout', leave)
  document.addEventListener('focusin', prepare)
  document.addEventListener('focusout', leave)
  document.addEventListener('click', cancel, true)
  window.addEventListener('pagehide', cancel)

  // Touchscreens have no hover. Only prepare the next step when the reader reaches it.
  const next = $('.adjacent a:last-child, .pager [rel=next]')
  if (next && matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      warm(next)
    })
    observer.observe(next)
  }
}
warmLinks()

// Leave fast navigations alone. A slow response gets a signal without delaying the click.
window.navigation?.addEventListener('navigate', (event) => {
  const url = new URL(event.destination.url)
  if (
    event.destination.sameDocument ||
    url.origin !== location.origin ||
    event.downloadRequest != null
  )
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

function mount() {
  const lang = document.documentElement.lang,
    l = t(lang),
    home = localized('/', lang)
  const toast = $('#toast')
  const language = $('#language')
  const options = $('#languages')
  function showLanguages(open) {
    options.hidden = !open
    language.setAttribute('aria-expanded', String(open))
  }
  language.onclick = () => showLanguages(options.hidden)
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.languages')) showLanguages(false)
  })
  document.addEventListener('focusin', (event) => {
    if (!event.target.closest('.languages')) showLanguages(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !options.hidden) {
      showLanguages(false)
      language.focus()
    }
  })
  function updateLanguages() {
    if (!document.querySelector('link[rel=canonical]')) return
    for (const link of options.querySelectorAll('a')) {
      // A filtered page can change from /page/2-en/ to /home-en/ without navigating.
      if (/-(en|tr)\/$/.test(location.pathname))
        link.pathname = location.pathname.replace(/-(en|tr)\/$/, '-' + link.lang + '/')
      link.search = location.search
      link.hash = location.hash
    }
  }
  options.addEventListener('click', (event) => {
    const current = event.target.closest('a[aria-current]')
    if (current) {
      event.preventDefault()
      language.focus()
    }
    showLanguages(false)
  })
  updateLanguages()
  window.addEventListener('hashchange', updateLanguages)

  const sort = $('.sort')
  let orderBy = 'new'
  function setOrder(value) {
    orderBy = value
    const trigger = sort.firstElementChild
    const label = sort.querySelector('.choices').getAttribute('aria-label')
    for (const button of sort.querySelectorAll('.choices button')) {
      button.setAttribute('aria-pressed', String(button.value === value))
      if (button.value === value) {
        trigger.querySelector('span').textContent = button.textContent
        trigger.setAttribute('aria-label', label + ' · ' + button.textContent)
      }
    }
  }
  for (const picker of all('.picker')) {
    const trigger = picker.firstElementChild
    const menu = picker.querySelector('.choices')
    function show(open) {
      menu.hidden = !open
      trigger.setAttribute('aria-expanded', String(open))
    }
    trigger.onclick = () => show(menu.hidden)
    document.addEventListener('click', (e) => {
      if (!picker.contains(e.target)) show(false)
    })
    picker.onfocusout = (e) => {
      if (e.relatedTarget && !picker.contains(e.relatedTarget)) show(false)
    }
    picker.onkeydown = (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        show(false)
        trigger.focus()
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
      e.preventDefault()
      show(true)
      const items = [...menu.querySelectorAll('button:not([hidden])')]
      const index = items.indexOf(document.activeElement)
      const last = items.length - 1
      const target = {
        Home: 0,
        End: last,
        ArrowUp: index <= 0 ? last : index - 1,
        ArrowDown: index === last ? 0 : index + 1,
      }
      items[target[e.key]].focus()
    }
    menu.onclick = (event) => {
      const button = event.target.closest('button')
      if (!button) return
      show(false)
      if (picker === sort) {
        setOrder(button.value)
        trigger.focus({ preventScroll: true })
        filter(true)
      } else {
        const body = picker.closest('.outline-body')
        const step = body.querySelector('[data-step="' + button.value + '"]')
        body.scrollTop +=
          step.closest('.chapter').getBoundingClientRect().top -
          body.getBoundingClientRect().top -
          picker.offsetHeight
        step.focus({ preventScroll: true })
        const rect = step.getBoundingClientRect()
        if (rect.bottom > innerHeight || rect.top < 0) body.scrollIntoView({ block: 'center' })
      }
    }
  }
  // Keep native details open while its contents collapse. Reverse the same timeline
  // on rapid clicks so a half-closed outline never jumps to its full height.
  for (const panel of all('.outline')) {
    const body = panel.querySelector('.outline-body')
    let animation
    panel.querySelector('summary').addEventListener('click', (event) => {
      if (!motion.matches || !body.animate) return
      event.preventDefault()
      const closing = panel.open && !panel.classList.contains('closing')
      panel.classList.toggle('closing', closing)
      if (animation) {
        animation.reverse()
        return
      }
      panel.open = true
      const height = body.getBoundingClientRect().height
      panel.classList.add('animating')
      animation = body.animate(
        [
          { height: '0px', opacity: 0 },
          { height: height + 'px', opacity: 1 },
        ],
        {
          duration: 230,
          easing: 'cubic-bezier(.35,0,.2,1)',
          direction: closing ? 'reverse' : 'normal',
        },
      )
      animation.onfinish = () => {
        if (panel.classList.contains('closing')) panel.open = false
        panel.classList.remove('closing', 'animating')
        animation = null
      }
    })
  }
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
    for (const step of all('[data-step]'))
      step.classList.toggle('done', done.has(step.dataset.step))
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
      !link.hash &&
      !link.target &&
      !link.hasAttribute('download') &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0 &&
      !event.defaultPrevented
    ) {
      event.preventDefault()
      window.scrollTo({ top: 0 })
      return
    }
    const button = event.target.closest('button')
    const icon = button?.querySelector('svg')
    if (icon && motion.matches) {
      icon
        .getAnimations()
        .find((a) => a.id === 'press')
        ?.cancel()
      icon.animate([{ scale: '0.88' }, { scale: '1' }], {
        id: 'press',
        duration: 180,
        easing: 'ease-out',
      })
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
      const body = outline.querySelector('.outline-body')
      const height = body.clientHeight
      const offset = current.getBoundingClientRect().top - body.getBoundingClientRect().top
      const inset = body.querySelector('.jump')?.offsetHeight ?? 0
      if (offset + current.offsetHeight > height || offset < inset)
        body.scrollTop += offset - height / 2
    }
    outline?.addEventListener('toggle', () => {
      const animation = outline.querySelector('.outline-body').getAnimations()[0]
      if (animation) animation.finished.then(revealStep, () => {})
      else revealStep()
    })
    if (outline) {
      const narrow = matchMedia('(max-width: 920px)')
      narrow.addEventListener('change', () => {
        for (const effect of outline.querySelector('.outline-body').getAnimations()) effect.finish()
        outline.open = !narrow.matches
      })
      window.addEventListener('resize', revealStep)
    }
    revealStep()
    $('.step-label a')?.addEventListener('click', () => (outline.open = true))
    // Finish collapsing before the browser calculates the fragment scroll position.
    const toc = $('.mobile-toc')
    toc?.querySelector('nav').addEventListener('click', () => {
      for (const a of toc.querySelector('nav').getAnimations()) a.finish()
      toc.open = false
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
    window.addEventListener('scroll', position, { passive: true })
    window.addEventListener('resize', position)
    position()
  }
  const input = $('.hero input[type=search]'),
    library = $('.library')
  const params = new URLSearchParams(location.search)
  if (params.has('kayitli')) {
    params.delete('kayitli')
    params.set('saved', '1')
  }
  const savedOnly = params.has('saved')
  const normalize = (value) =>
    value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
  let pending
  function load() {
    pending ??= fetch(l('/search.tr.json', '/search.json'))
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
      grid
        .getAnimations()
        .find((a) => a.id === 'results')
        ?.cancel()
      const y = Math.abs(offset) > 100 ? 4 : offset || 4
      grid.animate(
        [
          { opacity: changed ? 0.55 : 1, transform: `translateY(${y}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { id: 'results', duration: 160, easing: 'ease-out' },
      )
    }
  }
  async function filter(reset = false) {
    const { topic, base: root } = library.dataset
    const base = localized(root, lang)
    const query = input.value.trim()
    if (query) params.set('q', query)
    else params.delete('q')
    const relevance = sort.querySelector('[value=match]')
    if (query && relevance.hidden && orderBy === 'new' && !params.has('s')) setOrder('match')
    if (!query && orderBy === 'match') setOrder('new')
    relevance.hidden = !query
    if (orderBy === 'match' || (!query && orderBy === 'new')) params.delete('s')
    else params.set('s', orderBy)
    if (reset) params.delete('p')
    const active = query || savedOnly || orderBy !== 'new'
    document.querySelector('meta[name="robots"]').content = active
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large'
    // The original paginated document cannot describe the first page after clearing filters.
    if (!active && reset && library.dataset.page !== '1') {
      location.replace(base)
      return
    }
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
    history.replaceState(history.state, '', request)
    updateLanguages()
    for (const link of all('[data-filter]')) {
      const url = new URL(link.href)
      url.search = params.toString()
      url.searchParams.delete('p')
      link.href = url
    }
    const index = await load()
    const animate =
      motion.matches &&
      !document.activeViewTransition &&
      !document.documentElement.classList.contains('filtering')
    document.documentElement.classList.remove('filtering')
    if (!index || location.pathname + location.search !== request) return
    const saved = read('blog-saved')
    const phrase = normalize(query)
    const words = phrase.split(/\s+/)
    const list = index.filter(
      (p) =>
        (!savedOnly || saved.has(p.id)) &&
        (!topic || topic === p.topic) &&
        words.every((w) => p.search.includes(w)),
    )
    // Prefer a specific title match to an incidental mention in a long example.
    if (phrase && orderBy === 'match') {
      const rank = (post) => {
        const title = normalize(post.title)
        return title.includes(phrase) ? 2 : words.every((w) => title.includes(w)) ? 1 : 0
      }
      list.sort((a, b) => rank(b) - rank(a))
    }
    if (orderBy === 'old') list.reverse()
    if (orderBy === 'az') list.sort((a, b) => a.title.localeCompare(b.title, lang))
    const total = Math.ceil(list.length / size)
    const current = Math.max(1, Math.min(total, Math.floor(countPage)))
    history.replaceState(history.state, '', filteredUrl(current))
    updateLanguages()
    const previousTop = animate ? $('.grid').offsetTop : null
    $('.pager').innerHTML = pager(
      lang,
      current,
      total,
      active ? filteredUrl : (i) => localized(pagePath(root, i), lang),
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
    setOrder(['az', 'old'].includes(params.get('s')) ? params.get('s') : 'new')
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = 'Ctrl K'
    document.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        input.focus()
        input.select()
      }
    })
    input.onfocus = load
    input.oninput = () => filter(true)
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
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return
    refresh()
  })
  window.addEventListener('storage', refresh)
}
mount()
