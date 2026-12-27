import test from 'node:test'
import assert from 'node:assert/strict'
import { parsePost, normalize } from '../src/content.js'
import { article, home } from '../src/site.js'

test('Yalın Markdown ilk başlıktan ve paragraftan bilgi alır', () => {
  const post = parsePost('ornek.md', '# İlk rehber\r\n\r\n**Kısa** bir özet.')
  assert.equal(post.topic, 'genel')
  assert.equal(post.title, 'İlk rehber')
  assert.equal(post.description, 'Kısa bir özet.')
  assert.equal(post.path, '/posts/ornek/')
  assert.equal((article(post, [post]).match(/bir özet\.<\/p>/g) || []).length, 1)
})

test('Boş dosya ve taslak yayına girmez', () => {
  assert.equal(parsePost('bos.md', '  \n'), null)
  assert.equal(parsePost('taslak.md', '---\ndraft: true\n---'), null)
})

test('Yeni konu, iç içe yol, etiket ve Türkçe arama', () => {
  const post = parsePost('yeni-konu/alt/rehber.md', '---\ntitle: Işık\ntags: [görünüm]\n---\nÇığ ÖŞÜ')
  assert.equal(post.label, 'Yeni konu')
  assert.equal(post.path, '/posts/yeni-konu/alt/rehber/')
  assert.match(post.search, /isik .*gorunum cig osu/)
  assert.equal(normalize('İiIı'), 'iiii')
  assert.match(home([post]), /data-filter="yeni-konu"/)
})

test('Bölüm kimlikleri benzersizdir ve bağlantılar toplanır', () => {
  const post = parsePost(
    'bot/kod.md',
    '# Bot\n\n[geç](#ilk-adim)\n\n## İlk adım\n\n### İlk adım\n\n## Main\n\n![resim](/assets/bot.webp)',
  )
  assert.deepEqual(
    post.headings.map((h) => h.id),
    ['ilk-adim', 'ilk-adim-2', 'main-2'],
  )
  assert.deepEqual(post.links, ['#ilk-adim', '/assets/bot.webp'])
})

test('Ham HTML ve başlıktaki özel karakterler metin olarak gösterilir', () => {
  const post = parsePost('bot.md', '# <script>\n\n<script>alert(1)</script>')
  for (const page of [home([post]), article(post, [post])]) {
    assert.doesNotMatch(page, /<script>/)
    assert.match(page, /&lt;script&gt;/)
  }
})

test('Hatalı dosya, YAML ve başlık hiyerarşisi reddedilir', () => {
  assert.throws(() => parsePost('bad name.md', '# A\n\nB'), /klasör/)
  for (const raw of [
    '---\ntitle: A',
    '---\ndate: 2026-02-30\n---\n# A\n\nB',
    '---\ndratf: true\n---\n# A\n\nB',
    '# A\n\nB\n\n### C',
    '# A\n\nB\n\n# C',
    '# A',
    'B',
  ]) {
    assert.throws(() => parsePost('post.md', raw))
  }
})
