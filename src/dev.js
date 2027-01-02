import { headers } from './headers.js'
import './build.js'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'

const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  json: 'application/json',
  webp: 'image/webp',
  png: 'image/png',
  xml: 'application/xml',
}
const root = resolve('dist') + sep
const redirects = new Map(
  readFileSync(resolve(root, '_redirects'), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [from, to, code = '302'] = line.split(/\s+/)
      return [from, { to, code: Number(code) }]
    }),
)
const port = Number(process.env.PORT || 4321)
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    const pathname = decodeURIComponent(url.pathname)
    const rule = redirects.get(pathname)
    if (rule) {
      res.writeHead(rule.code, { Location: rule.to + url.search }).end()
      return
    }
    const file = resolve(root, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root)) throw Error()
    if (!pathname.endsWith('/') && (await stat(file)).isDirectory()) {
      res.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
      return
    }
    const data = await readFile(file)
    res
      .writeHead(200, {
        'Content-Type': types[extname(file).slice(1)] ?? 'text/plain; charset=utf-8',
        ...headers['/*'],
        ...(pathname.startsWith('/assets/') && headers['/assets/*']),
        ...headers[pathname],
      })
      .end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(root + '404.html'))
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
