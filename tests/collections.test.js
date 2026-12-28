import test from 'node:test'
import assert from 'node:assert/strict'
import { collections, features } from '../src/collections.js'
import { loadPosts } from '../src/content.js'
import { listingMeta } from '../src/seo.js'

test('Arşiv özeti ve görseli yalnızca listedeki yazıyı izler', () => {
  const current = { id: 'baslangic/data-saver', cover: 'data' }
  const other = { id: 'example/other', cover: 'photo', description: 'Another article.' }
  const page = listingMeta({}, 'en', 3, [other, current])
  assert.equal(page.cover, current.cover)
  assert.equal(page.description, features.home[current.id].en)
  const changed = listingMeta({}, 'en', 3, [other])
  assert.equal(changed.cover, other.cover)
  assert.ok(changed.description.includes(other.description))
  assert.notEqual(changed.description, page.description)
  assert.equal(listingMeta({}, 'en', 1, [current]).description, collections.home.en.description)
})

test('Öne çıkan yazılar doğru kategoride ve her iki dilde bulunur', () => {
  const posts = loadPosts()
  for (const [key, notes] of Object.entries(features)) {
    assert.ok(collections[key])
    for (const [id, note] of Object.entries(notes)) {
      for (const lang of ['en', 'tr']) {
        assert.ok(note[lang]?.trim(), id)
        const article = posts.find((p) => p.id === id && p.lang === lang)
        assert.ok(article, id)
        if (key !== 'home') assert.equal(article.topic, key)
        assert.notEqual(note[lang], article.description)
      }
    }
  }
})
