import test from 'node:test'
import assert from 'node:assert/strict'
import { browserLanguage, resolveLanguage } from '../src/routing.js'

test('Language negotiation respects regional tags, weight, order and unsupported languages', () => {
  for (const [header, expected] of [
    ['tr-TR,tr;q=0.9,en-US;q=0.8', 'tr'],
    ['fr, en-GB;q=0.4, TR;q=0.8', 'tr'],
    ['en-US, tr-TR', 'en'],
    ['tr;q=0.5, en;q=0.5', 'tr'],
    ['tr;q=0, en;q=0.1', 'en'],
    ['tr;q=0', 'en'],
    ['zh-Hant, *', 'en'],
    ['trick, tr;q=bad', 'en'],
    ['', 'en'],
  ]) assert.equal(browserLanguage(header), expected, header)
})

test('Only published neutral pages negotiate, including pages with no translation yet', () => {
  const routes = { '/bots/demo/': { en: '/bots/demo-en/' } }
  const resolve = (path) => resolveLanguage(routes, new URL(path, 'https://blog.velity.app'),
    new Headers({ 'Accept-Language': 'tr' }))
  for (const path of ['/bots/demo/', '/bots/demo', '/bots/demo/index.html'])
    assert.equal(resolve(path + '?a=1').location, '/bots/demo-en/?a=1')
  for (const path of ['/bots/demo-en/', '/bots/demo-tr/', '/bots/demo-fr/', '/other/', '/rss.xml'])
    assert.equal(resolve(path), undefined)
})
