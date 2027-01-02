import test from 'node:test'
import assert from 'node:assert/strict'
import MarkdownIt from 'markdown-it'
import { mkdirSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { connect, loadPosts, normalize, parsePost } from '../src/content.js'
import { article, layout } from '../src/site.js'
import { pagePath, pager } from '../assets/catalog.js'

const post = (file = 'bot/kod/tr.md', text = '# İlk yazı\n\n**Kısa** bir özet.', meta = '') =>
  parsePost(file, '---\ndate: 2026-12-28\n' + meta + '\n---\n' + text)
test('H1 ve ilk paragraftan başlık ve özet alınır', () => {
  const p = post()
  assert.equal(p.title, 'İlk yazı')
  assert.equal(p.description, 'Kısa bir özet.')
  assert.equal(p.path, '/bots/kod/')
  connect([p], [])
  assert.equal((article(p, [p]).match(/bir özet\.<\/p>/g) || []).length, 1)
})
test('Boş dosya ve taslak yayına girmez', () => {
  assert.equal(parsePost('bos.md', '  \n'), null)
  assert.equal(parsePost('taslak.md', '---\ndraft: true\n---'), null)
})
test('Önem ayarı çeviriler arasında paylaşılır ve yalnızca boolean kabul eder', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'blog-posts-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const id of ['bot/kod', 'bot/alt/yazi']) {
    mkdirSync(join(dir, id), { recursive: true })
    for (const lang of ['tr', 'en'])
      writeFileSync(join(dir, id, lang + '.md'), '---\ndate: 2026-12-28\n---\n# A\n\nB')
  }
  const config = join(dir, 'bot/alt/yazi/config.yml')
  writeFileSync(config, 'important: true\nslug: example\ncover: custom')
  const posts = loadPosts(dir)
  assert.equal(posts.length, 4)
  assert.equal(posts.filter((p) => p.path === '/bots/example/' && p.cover === 'custom').length, 2)
  for (const p of posts) assert.equal(p.important, p.id === 'bot/alt/yazi')
  writeFileSync(config, 'important: false')
  assert.ok(loadPosts(dir).every((p) => p.important === false))
  for (const invalid of ['important: "false"', 'important: 1', 'importent: true']) {
    writeFileSync(config, invalid)
    assert.throws(() => loadPosts(dir), /bot\/alt\/yazi\/config\.yml/)
  }
  writeFileSync(config, '{}')
  writeFileSync(join(dir, 'bot/config.yml'), 'important: true')
  assert.throws(() => loadPosts(dir), /bot\/config\.yml/)
})
test('Yeni konu, iç içe yol, etiket ve Türkçe arama', () => {
  const p = post('yeni-konu/alt/yazi/tr.md', '# Işık\n\nÇığ ÖŞÜ', 'tags: [görünüm]')
  assert.equal(p.label, 'Yeni konu')
  assert.equal(p.path, '/yeni-konu/alt/yazi/')
  assert.match(p.search, /isik .*gorunum cig osu/)
  assert.equal(normalize('İiIı'), 'iiii')
})
test('Benzersiz bölüm kimlikleri ve bağlantılar', () => {
  const p = post(
    undefined,
    '# Bot\n\n[geç](#ilk-adim)\n\n## İlk adım\n\n### İlk adım\n\n## Main\n\n![resim](/assets/bot.webp)',
  )
  assert.deepEqual(
    p.headings.map((h) => h.id),
    ['ilk-adim', 'ilk-adim-2', 'main-2'],
  )
  assert.deepEqual(p.links, ['#ilk-adim', '/assets/bot.webp'])
})
test('Ham HTML ve JSON-LD başlığı güvenli gösterilir', () => {
  const p = post(undefined, '# </script><script>\n\n<script>alert(1)</script>')
  connect([p], [])
  const html = layout(p, article(p, [p]))
  assert.doesNotMatch(html, /<script>/)
  assert.match(html, /&lt;script&gt;/)
  JSON.parse(html.match(/ld\+json">(.+?)<\/script>/)[1])
})
test('Geçersiz dosya, tarih, YAML ve başlık hiyerarşisi reddedilir', () => {
  for (const file of [
    'bad name/tr.md',
    'en/a/tr.md',
    'posts/a/tr.md',
    'bot/kod.md',
    'bot/kod/de.md',
  ])
    assert.throws(() => post(file))
  for (const raw of ['---\ntitle: A', '---\ndate: 2026-02-30\n---\n# A\n\nB', '# A\n\nB'])
    assert.throws(() => parsePost('bot/kod/tr.md', raw))
  for (const raw of ['# A\n\nB\n\n### C', '# A\n\nB\n\n# C', '# A', 'B'])
    assert.throws(() => post(undefined, raw))
  for (const raw of ['dratf: true', 'updated: 2020-01-01', 'slug: ../test', 'slug: localized'])
    assert.throws(() => post(undefined, undefined, raw))
})
test('Eksik bağlantı, adres çakışması ve hatalı seri derlemeyi durdurur', () => {
  assert.throws(() => connect([post(undefined, undefined, 'related: [bot/yok]')], []), /Geçersiz/)
  assert.throws(() => connect([post(), post('bot/kod/tr.md')], []), /çakışması/)
  const series = (ids) => [
    [
      'bot',
      JSON.stringify([
        {
          title: { tr: 'Seri', en: 'Series' },
          sections: [{ title: { tr: 'Konu', en: 'Topic' }, posts: ids }],
        },
      ]),
    ],
  ]
  assert.throws(() => connect([post()], series(['yok'])), /eksik/)
  assert.throws(() => connect([post()], series(['kod', 'kod'])), /Tekrarlanan/)
  assert.throws(
    () => connect([post(), post('bot/kod/en.md'), post('bot/iki/tr.md')], series(['kod', 'iki'])),
    /Eksik çeviri/,
  )
  const steps = Array.from({ length: 65 }, (_, i) => 'step-' + i)
  const result = connect(
    steps.map((id) => post('bot/' + id + '/tr.md')),
    series(steps),
  )
  assert.equal(result.at(-1).step, 65)
  assert.equal(result[0].series.steps[50].path, '/bots/step-50/')
})
test('Bağlantılar iki yönlü, seri sırası iki dilde aynı', () => {
  const posts = loadPosts()
  for (const p of posts) {
    for (const id of p.neighbors)
      assert.ok(posts.find((q) => q.id === id && p.lang === q.lang).neighbors.has(p.id))
    for (const [lang, path] of Object.entries(p.variants)) {
      assert.equal(path, p.path)
      const q = posts.find((x) => x.path === path && x.lang === lang)
      assert.deepEqual(
        q.headings.map((h) => h.id),
        p.headings.map((h) => h.id),
      )
      assert.equal(q.cover, p.cover)
      assert.equal(q.id, p.id)
      assert.equal(q.step, p.step)
    }
  }
})
test('Uzun liste ilk, geçerli ve son sayfa bağlantılarını tutar', () => {
  assert.equal(pagePath('/', 1, 'tr'), '/')
  assert.equal(pagePath('/bots/', 3, 'en'), '/bots/page/3/')
  assert.equal(pager('tr', 1, 1, String), '')
  const html = pager('tr', 14, 57, (i) => pagePath('/', i, 'tr'))
  for (const path of ['/', '/page/13/', '/page/14/', '/page/15/', '/page/57/'])
    assert.ok(html.includes('href="' + path + '"'))
  assert.ok(!html.includes('/page/4/'))
})

test('Eski bölüm adresleri her iki dilde geçerli kalır', async () => {
  const { default: redirects } = await import('../src/redirects.json', { with: { type: 'json' } })
  const posts = loadPosts()
  for (const [from, anchors] of Object.entries(redirects.headings)) {
    for (const lang of ['en', 'tr']) {
      const post = posts.find((p) => p.lang === lang && p.path === redirects.aliases[from])
      assert.ok(post, from)
      for (const anchor of Object.values(anchors))
        assert.ok(
          post.headings.some((h) => h.id === anchor),
          from + '#' + anchor,
        )
    }
  }
})

test('Executable snippets match across translations', () => {
  const md = new MarkdownIt()
  const examples = (id, lang) => {
    const source = readFileSync('posts/' + id + '/' + lang + '.md', 'utf8')
    return md.parse(source, {})
      .filter((token) => token.type === 'fence' && /^(js|ts|sh)\b/.test(token.info))
      .map(({ info, content }) => [info, content])
  }
  for (const { id, lang } of loadPosts()) {
    if (lang === 'tr') assert.deepEqual(examples(id, 'tr'), examples(id, 'en'), id)
  }
})

test('Renamed sections retain shared links without leaking anchor syntax into search or HTML', () => {
  const en = post('bot/demo/en.md', '# Demo\n\nIntro\n\n## Test `ping` {#try-it}')
  const tr = parsePost('bot/demo/tr.md', '---\ndate: 2026-12-28\n---\n# Demo\n\nÖzet\n\n## Komutu dene', {}, en)
  assert.deepEqual(en.headings, [{ title: 'Test ping', level: 2, id: 'try-it' }])
  assert.equal(tr.headings[0].id, 'try-it')
  assert.match(en.html, /<h2 id="try-it">Test <code>ping<\/code><\/h2>/)
  assert.doesNotMatch(en.search, /try-it/)
  for (const id of ['main', 'demo', 'bad id', 'A', '']) {
    assert.throws(() => post('bot/demo/en.md', '# Test\n\nIntro\n\n## Demo\n\n## Test {#' + id + '}'), /bölüm kimliği/)
  }
  assert.throws(() => post('bot/demo/tr.md', '# A\n\nB\n\n## C {#test}'), /bölüm kimliği/)
})

test('The article graph links to visible sections and cites each reference once', async () => {
  const { seo } = await import('../src/seo.js')
  const url = 'https://status.velity.app/'
  const doc = post('bot/demo/en.md', '# Demo\n\n[Guide](' + url + ') and [API](' + url +
    ')\n\n## Compare retries {#try-it}\n\n[Store](https://apps.apple.com/app/id6840405539)')
  const graph = (page) => JSON.parse(seo(page).match(/<script[^>]*>(.*)<\/script>/)[1])['@graph']
    .find((item) => item['@type'] === 'BlogPosting')
  assert.deepEqual(graph(doc).citation, [{ '@type': 'CreativeWork', url }])
  assert.deepEqual(graph(doc).hasPart, [{
    '@type': 'WebPageElement', name: 'Compare retries', url: 'https://blog.velity.app/bots/demo/#try-it',
  }])
  assert.equal(graph({ ...doc, links: ['/bots/', 'https://status.velity.app.example.org/',
    'https://core.telegram.org/bots/api#getupdates'] }).citation, undefined)
})
