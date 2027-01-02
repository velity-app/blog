import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { localized } from '../assets/catalog.js'

test('English lives at root and Turkish lives under /tr/, with legacy redirects preserved', () => {
  assert.equal(localized('/', 'en'), '/')
  assert.equal(localized('/', 'tr'), '/tr/')
  assert.equal(localized('/bots/first-bot/', 'en'), '/bots/first-bot/')
  assert.equal(localized('/bots/first-bot/', 'tr'), '/tr/bots/first-bot/')

  execFileSync(process.execPath, ['src/build.js'], { stdio: 'ignore' })
  assert.equal(existsSync('dist/index.html'), true)
  assert.equal(existsSync('dist/tr/index.html'), true)
  assert.equal(existsSync('dist/bots/first-bot/index.html'), true)
  assert.equal(existsSync('dist/tr/bots/first-bot/index.html'), true)

  const lines = readFileSync('dist/_redirects', 'utf8').trim().split('\n')
  const map = new Map(
    lines.map((line) => {
      const [from, to, code] = line.split(/\s+/)
      return [from, { to, code: Number(code) }]
    }),
  )
  assert.deepEqual(map.get('/home-en/'), { to: '/', code: 301 })
  assert.deepEqual(map.get('/home-tr/'), { to: '/tr/', code: 301 })
  assert.deepEqual(map.get('/bots/first-bot-en/'), { to: '/bots/first-bot/', code: 301 })
  assert.deepEqual(map.get('/bots/first-bot-tr/'), { to: '/tr/bots/first-bot/', code: 301 })
  assert.deepEqual(map.get('/en/'), { to: '/', code: 301 })
  assert.ok(lines.length <= 2000, 'Cloudflare static _redirects limit is 2,000 lines')
})
