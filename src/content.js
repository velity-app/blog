import { readFileSync, readdirSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/common'
import { parse } from 'yaml'
import { z } from 'zod'

export const topics = {
  baslangic: ['Başlangıç', 'compass', 'start'],
  mesajlasma: ['Mesajlaşma', 'messages-square', 'messages'],
  gizlilik: ['Gizlilik', 'shield-check', 'privacy'],
  bot: ['Botlar', 'bot', 'bot'],
  paylasim: ['Paylaşım', 'images', 'stories'],
  genel: ['Genel', 'book-open', 'start'],
}

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const metadata = z.strictObject({
  title: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  date: z.iso.date().optional(),
  order: z.number().int().nonnegative().default(100),
  cover: z.string().regex(slug).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  draft: z.boolean().default(false),
})
const md = new MarkdownIt({
  html: false,
  highlight(code, lang) {
    return lang && hljs.getLanguage(lang) ? hljs.highlight(code, { language: lang }).value : ''
  },
})
export const escape = md.utils.escapeHtml
const plain = (token) =>
  token.children
    .filter((child) => !child.type.startsWith('html'))
    .map((child) => child.content || (child.type === 'softbreak' ? ' ' : ''))
    .join('')

export function normalize(value) {
  return value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
}

export function parsePost(file, source) {
  const raw = source.replaceAll('\r\n', '\n').trim()
  if (!raw) return null
  const header = raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  if (!header && raw.startsWith('---\n')) throw Error('YAML başlığı kapatılmadı')
  const meta = metadata.parse(header ? parse(header[1]) : {})
  if (meta.draft) return null

  const parts = file.slice(0, -3).split('/')
  if (!parts.every((part) => slug.test(part))) throw Error('Geçersiz dosya veya klasör adı')
  const topic = parts.length > 1 ? parts[0] : 'genel'
  const [label, icon, cover] = Object.hasOwn(topics, topic)
    ? topics[topic]
    : [topic.replaceAll('-', ' ').replace(/^./, (c) => c.toLocaleUpperCase('tr')), 'book-open', 'start']
  const path = '/posts/' + parts.join('/') + '/'
  const tokens = md.parse(raw.slice(header?.[0].length ?? 0), {})
  if (tokens[0]?.tag === 'h1') {
    const h1 = plain(tokens[1])
    if (meta.title && meta.title !== h1) throw Error('title ile H1 farklı')
    meta.title = h1
    tokens.splice(0, 3)
  }
  if (!meta.title) throw Error('title veya H1 gerekli')
  const lead = meta.description
  const ids = new Set(['main', 'theme', 'copy', 'toast', 'saved'])
  const headings = [],
    links = [],
    content = []
  let previousLevel = 1
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      const level = Number(token.tag.slice(1))
      const title = plain(tokens[i + 1])
      if (!title || level === 1 || level > previousLevel + 1) throw Error('Başlık sırasını kontrol et')
      previousLevel = level
      const base =
        normalize(title)
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'bolum'
      let id = base,
        count = 1
      while (ids.has(id)) id = base + '-' + ++count
      ids.add(id)
      token.attrSet('id', id)
      headings.push({ id, title, level })
    }
    if (token.type === 'inline') {
      const line = plain(token)
      content.push(line)
      if (tokens[i - 1]?.type === 'paragraph_open' && line) meta.description ??= line.slice(0, 180)
      for (const child of token.children) {
        const target = child.attrGet('href') ?? child.attrGet('src')
        if (target != null) links.push(target)
      }
    }
    if (token.type === 'fence' || token.type === 'code_block') content.push(token.content)
  }
  const text = content.join(' ').trim()
  if (!text || !meta.description) throw Error('Gövde ve özet veya ilk paragraf gerekli')
  return {
    ...meta,
    lead,
    topic,
    label,
    icon,
    path,
    headings,
    links,
    cover: meta.cover ?? cover,
    minutes: Math.ceil(text.split(/\s+/).length / 200),
    search: normalize([meta.title, label, meta.description, ...meta.tags, text].join(' ')),
    html: md.renderer.render(tokens, md.options, {}),
  }
}

export function loadPosts() {
  const posts = []
  for (const file of readdirSync('posts', { recursive: true }).sort()) {
    if (!file.endsWith('.md')) continue
    try {
      const post = parsePost(file, readFileSync('posts/' + file, 'utf8'))
      if (post) posts.push(post)
    } catch (error) {
      throw Error(file + ' → ' + error.message, { cause: error })
    }
  }
  if (!posts.length) throw Error('Yayımlanabilir rehber yok')
  return posts.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.order - b.order)
}
