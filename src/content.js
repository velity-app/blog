import { readFileSync, readdirSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/common'
import { parse } from 'yaml'
import { z } from 'zod'

export const topics = {
  baslangic: ['Başlangıç', 'compass', 'start', 'Getting started', 'getting-started'],
  mesajlasma: ['Mesajlaşma', 'messages-square', 'messages', 'Messaging', 'messaging'],
  gizlilik: ['Gizlilik', 'shield-check', 'privacy', 'Privacy', 'privacy'],
  bot: ['Botlar', 'bot', 'bot', 'Bots', 'bots'],
  paylasim: ['Paylaşım', 'images', 'stories', 'Sharing', 'sharing'],
  genel: ['Genel', 'book-open', 'start', 'General', 'general'],
}

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const postId = z.string().regex(/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/)
const reserved = ['posts', 'en', 'assets', 'sayfa', 'page', 'recents']
const postConfig = z.strictObject({ important: z.boolean().default(false) })
export const root = (lang) => (lang === 'en' ? '/en/' : '/')
export function category(topic, lang) {
  const fallback = topic.replaceAll('-', ' ').replace(/^./, (c) => c.toLocaleUpperCase(lang))
  const [tr, icon, cover, en, slug] = Object.hasOwn(topics, topic)
    ? topics[topic]
    : [fallback, 'book-open', 'start', fallback, topic]
  return {
    topic,
    icon,
    cover,
    label: lang === 'tr' ? tr : en,
    base: root(lang) + (lang === 'tr' ? topic : slug) + '/',
  }
}
const metadata = z.strictObject({
  title: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  date: z.iso.date().optional(),
  updated: z.iso.date().optional(),
  slug: z.string().regex(slug).optional(),
  related: z.array(postId).default([]),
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
// Render the toolbar with the code so adding clipboard support never moves the text.
for (const type of ['fence', 'code_block']) {
  const render = md.renderer.rules[type]
  md.renderer.rules[type] = (tokens, i, options, env, renderer) => {
    const language = tokens[i].info.trim().split(/\s+/)[0].toUpperCase()
    const label = env.lang === 'tr' ? 'Kopyala' : 'Copy'
    const toolbar = `<span>${escape(language)}</span><button disabled>${label}</button>`
    return render(tokens, i, options, env, renderer).replace('<pre>', () => '<pre>' + toolbar)
  }
}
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
  const lang = parts.pop()
  const topic = parts[0]
  if (
    !['tr', 'en'].includes(lang) ||
    parts.length < 2 ||
    !parts.every((part) => slug.test(part)) ||
    reserved.includes(topic)
  ) {
    throw Error('Klasör düzeni konu/yazi/{tr,en}.md olmalı')
  }
  if (!meta.date || meta.updated < meta.date)
    throw Error('Yayın veya güncelleme tarihini kontrol et')
  const id = parts.join('/')
  const { label, icon, cover, base } = category(topic, lang)
  const path = base + (meta.slug ?? parts.slice(1).join('/')) + '/'
  const tokens = md.parse(raw.slice(header?.[0].length ?? 0), {})
  if (tokens[0]?.tag === 'h1') {
    const h1 = plain(tokens[1])
    if (meta.title && meta.title !== h1) throw Error('title ile H1 farklı')
    meta.title = h1
    tokens.splice(0, 3)
  }
  if (!meta.title) throw Error('title veya H1 gerekli')
  const lead = meta.description
  const ids = new Set([
    'main',
    'copy',
    'toast',
    'saved',
    'language',
    'progress',
    'series',
    'library',
  ])
  const headings = [],
    links = [],
    content = []
  let previousLevel = 1
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      const level = Number(token.tag.slice(1))
      const title = plain(tokens[i + 1])
      if (!title || level === 1 || level > previousLevel + 1)
        throw Error('Başlık sırasını kontrol et')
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
    id,
    lang,
    base,
    topic,
    label,
    icon,
    path,
    headings,
    links,
    cover: meta.cover ?? cover,
    minutes: Math.ceil(text.split(/\s+/).length / 200),
    search: normalize([meta.title, label, meta.description, ...meta.tags, text].join(' ')),
    html: md.renderer.render(tokens, md.options, { lang }),
  }
}

const translation = z.strictObject({ tr: z.string().trim().min(1), en: z.string().trim().min(1) })
const manifest = z
  .array(
    z.strictObject({
      title: translation,
      sections: z
        .array(z.strictObject({ title: translation, posts: z.array(postId).min(1) }))
        .min(1),
    }),
  )
  .min(1)

export function connect(posts, seriesFiles) {
  const catalog = new Map()
  const routes = new Map()
  for (const p of posts) {
    if (routes.has(p.path)) throw Error('Adres çakışması: ' + p.path)
    routes.set(p.path, p)
    const variants = catalog.get(p.id) ?? {}
    variants[p.lang] = p.path
    catalog.set(p.id, variants)
    p.variants = variants
    p.neighbors = new Set()
  }
  for (const p of posts) {
    for (const id of p.related) {
      if (id === p.id || !catalog.get(id)?.[p.lang])
        throw Error(p.path + ' → Geçersiz ilgili yazı: ' + id)
      p.neighbors.add(id)
    }
  }
  for (const [topic, raw] of seriesFiles) {
    for (const series of manifest.parse(parse(raw))) {
      for (const lang of ['tr', 'en']) {
        const list = posts.filter((p) => p.topic === topic && p.lang === lang)
        const lookup = new Map(list.map((p) => [p.id, p]))
        const sections = series.sections.map((section) => ({
          title: section.title[lang],
          posts: section.posts.map((slug) => {
            const id = topic + '/' + slug
            if (!catalog.has(id)) throw Error('Seride eksik yazı: ' + id)
            return lookup.get(id)
          }),
        }))
        const steps = sections.flatMap((section) => section.posts)
        if (!steps.some(Boolean)) continue
        if (!steps.every(Boolean)) throw Error(series.title[lang] + ' → Eksik çeviri: ' + lang)
        const track = { title: series.title[lang], sections, steps }
        steps.forEach((post, i) => {
          if (post.series) throw Error('Tekrarlanan seri adımı: ' + post.path)
          post.series = track
          post.step = i + 1
          post.section = sections.find((s) => s.posts.includes(post)).title
          post.search += ' ' + normalize(track.title + ' ' + post.section)
        })
      }
    }
  }
  for (const p of posts) {
    for (const link of p.links) {
      const target = routes.get(link.split(/[?#]/)[0])
      if (target && target !== p) p.neighbors.add(target.id)
    }
  }
  for (const p of posts) {
    for (const id of p.neighbors) routes.get(catalog.get(id)[p.lang])?.neighbors.add(p.id)
  }
  return posts
}

export function loadPosts(directory = 'posts') {
  const seriesFiles = new Map()
  const configs = new Map()
  const posts = []
  const files = new Set(readdirSync(directory, { recursive: true }).sort())
  for (const file of files) {
    if (file.endsWith('/series.yml') && !/^[a-z0-9-]+\/series\.yml$/.test(file))
      throw Error('Geçersiz seri yolu: ' + file)
    if (/^[a-z0-9-]+\/series\.yml$/.test(file))
      seriesFiles.set(file.split('/')[0], readFileSync(directory + '/' + file, 'utf8'))
    try {
      if (basename(file) === 'config.yml') {
        const id = dirname(file)
        if (!files.has(id + '/tr.md') && !files.has(id + '/en.md'))
          throw Error('config.yml yazının dil dosyalarıyla aynı klasörde olmalı')
        configs.set(id, postConfig.parse(parse(readFileSync(directory + '/' + file, 'utf8'))))
        continue
      }
      if (!file.endsWith('.md')) continue
      const post = parsePost(file, readFileSync(directory + '/' + file, 'utf8'))
      if (post) posts.push(post)
    } catch (error) {
      throw Error(file + ' → ' + error.message, { cause: error })
    }
  }
  if (!posts.length) throw Error('Yayımlanabilir yazı yok')
  for (const post of posts) post.important = configs.get(post.id)?.important ?? false
  return connect(posts, seriesFiles).sort(
    (a, b) => b.date.localeCompare(a.date) || a.order - b.order || a.id.localeCompare(b.id),
  )
}
