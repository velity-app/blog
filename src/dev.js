import './build.js'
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
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root)) throw Error()
    if (!path.endsWith('/') && (await stat(file)).isDirectory()) {
      const url = new URL(req.url, 'http://localhost')
      res.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
      return
    }
    const data = await readFile(file)
    res
      .writeHead(200, {
        'Content-Type':
          types[path.endsWith('/recents') ? 'json' : extname(file).slice(1)] ??
          'text/plain; charset=utf-8',
      })
      .end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile(root + '404.html'))
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
