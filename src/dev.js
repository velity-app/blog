import { headers, pageHeaders } from './headers.js'
import { neutralRoutes } from './build.js'
import { resolveLanguage } from './routing.js'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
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
const port = Number(process.env.PORT || 4321)
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    const match = resolveLanguage(neutralRoutes, url, new Headers(req.headers))
    if (match?.location) {
      res.writeHead(302, { ...match.headers, Location: match.location }).end()
      return
    }
    const path = match?.rewrite ?? decodeURIComponent(url.pathname)
    const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root)) throw Error()
    if (!path.endsWith('/') && (await stat(file)).isDirectory()) {
      res.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
      return
    }
    const data = await readFile(file)
    res
      .writeHead(200, {
        'Content-Type': types[extname(file).slice(1)] ?? 'text/plain; charset=utf-8',
        ...headers['/*'],
        ...headers[path],
        ...(/-(en|tr)\/$/.test(path) && pageHeaders),
        ...match?.headers,
      })
      .end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(root + '404.html'))
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
