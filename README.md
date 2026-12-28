# Velity Blog

[Velity Blog](https://blog.velity.app/) publishes articles in Turkish and English. Each article has a folder in [posts/](posts/) with one Markdown file per language.

## Local development

Use Node.js 22.14 or later and npm.

```sh
npm ci
npm run dev
```

Open [localhost](http://127.0.0.1:4321/) and refresh after editing. Run `npm run check` to test the content and build the site in `dist/`. For browser tests, run `npx playwright install chromium` once, then `npm run e2e`.

## Appearance and motion

The [page template](src/site.js) draws the sapphire and amber lines as inline SVG. The [stylesheet](assets/style.css) keeps the search field and topic bar aligned across listings. Use the same header dimensions for all topics.

Internal links use native navigation. Supporting browsers can prefetch a page on hover or press. When a cross-document transition runs, a single fade replaces the entrance animation. Reduced motion disables both effects. On browsers with the Navigation API, a thin loading bar appears if the next page takes more than 180 ms. Search and sorting reuse existing cards and animate changes to the result list without moving the search controls.

Keep image dimensions in the generated HTML and reserve space for controls before JavaScript runs. The [browser tests](e2e/blog.spec.js) check the layout with slow assets and reduced motion.

## Write an article

Create `posts/<topic>/<article>/` using lowercase letters, digits and hyphens. Keep this path stable. It connects translations, bookmarks and series progress.

| Source | Published path |
| --- | --- |
| [bot/ilk-bot/tr.md](posts/bot/ilk-bot/tr.md) | `/bot/ilk-bot/` |
| [bot/ilk-bot/en.md](posts/bot/ilk-bot/en.md) | `/en/bots/first-bot/` |

For example, start a draft in `posts/bot/olaylar/en.md`.

```md
---
title: Listen for bot events
slug: events
date: 2026-12-28
tags: [bot, events]
related: [bot/ilk-bot]
draft: true
---

Start with [your first bot](/en/bots/first-bot/) and add an event listener
before signing in.
```

- Set `date` to the publication day in `YYYY-MM-DD` format. Use `updated` for later edits. Lower `order` values appear first on the same day. The default is 100.
- Use `slug` to localize the URL and `description` to override the first paragraph on article cards. Set topic names, English paths and default covers in [topics](src/content.js).
- Use `related` for links by folder ID in either language. In the article body, link to the published path in the reader’s language.
- Remove `draft: true` to publish on the next build. Future dates do not delay publication. Drafts committed to this public repository are visible on GitHub.

## Series

List article folders in reading order in `posts/<topic>/series.yml`. See the [bot series](posts/bot/series.yml) for a complete example.

```yaml
- title: { tr: Node.js ile bot geliştirme, en: Building a bot with Node.js }
  sections:
    - title: { tr: İlk adımlar, en: First steps }
      posts: [ilk-bot, komutlar]
```

Each article can belong to one series. Include every step in each language the series supports. The build generates the outline and previous and next links.

## Recent articles

The [Turkish](https://blog.velity.app/recents.json) and [English](https://blog.velity.app/en/recents.json) feeds list up to 10 articles each, newest first. The extensionless paths `/recents` and `/en/recents` return the same data.

```json
[
  {
    "seo": "baslangic/ilk-adimlar",
    "url": "https://blog.velity.app/baslangic/ilk-adimlar/",
    "date": "2026-12-28",
    "important": false
  }
]
```

To flag an article for in-app announcements, add [config.yml](posts/baslangic/ilk-adimlar/config.yml) beside its translations.

```yaml
important: true
```

The flag applies to both languages and defaults to `false`. It does not change the publication date or feed order.

For a seven-day window, select the first unseen item with `important === true` and a `date` between today and six days ago, inclusive. Open its `url` in the WebView. The feed only covers the latest 10 articles, even if more were published this week.

RSS includes up to 50 articles per language in [Turkish](https://blog.velity.app/rss.xml) and [English](https://blog.velity.app/en/rss.xml).
