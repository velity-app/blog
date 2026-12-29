# Velity Blog

[Velity Blog](https://blog.velity.app/) publishes articles in English and Turkish. Each translation has a stable URL and complete HTML that works without JavaScript. The final segment ends in `-en` or `-tr`.

## Browse the library

Each collection has an ordered reading list. Use **Jump to section** to reach a chapter, or mark individual articles complete and resume from the first unfinished step. Progress and bookmarks are shared across the two languages in the same browser.

- [Getting started](posts/baslangic/series.yml) covers sign-up, profiles, device preferences and notifications.
- [Messaging](posts/mesajlasma/series.yml) covers conversations, files, location and calls.
- [Groups](posts/groups/series.yml) covers roles, handovers, voting and bot permissions.
- [Privacy](posts/gizlilik/series.yml) covers audiences, sessions, reports and account recovery.
- [Sharing](posts/paylasim/series.yml) covers publishing, stories, archives and discovery.
- [Bots](posts/bot/series.yml) includes standalone examples for the [Velity Node.js SDK](https://github.com/velity-app/velity-bot-node). Start with [a test bot](posts/bot/ilk-bot/en.md). Live examples need an enabled Bot API account. Run one receiver at a time and review command replacements and public actions before running any example.

## Practical examples

- [Leave a note and find its replies](posts/mesajlasma/notes/en.md) explains where an answer goes when the note is visible to several people.
- [Compare feed and group polls](posts/groups/feed-or-group-poll/en.md) works through two decisions for a cinema club.
- [Check call privacy](posts/gizlilik/call-privacy/en.md) explains why an accepted chat can still have a call restriction.
- [Choose a bot in a group](posts/groups/choose-command/en.md) shows how to address a command shared by two bots.
- [Test commands offline](posts/bot/test-commands/en.md) uses the SDK parser and Node’s test runner without connecting to a bot.
- [Compare pagination in Velity and Discord](posts/bot/older-page/en.md) explains why a fixed page size can drop messages.
- [Handle repeated deliveries](posts/bot/retry-key/en.md) distinguishes a Telegram update offset from a Velity acknowledgement.
- [Test two uploads offline](posts/bot/two-files/en.md) simulates a failed second upload and checks that the bot never sends a partial kit.

## Search and navigation

Listings show nine articles per page. Search matches all query words across the selected language and topic. Best match prioritizes a title phrase, then individual words in the title. Select a different sort order to browse matching articles by date or title. The sort and chapter menus support arrow keys, Home, End and Escape. The 404 page offers a search across all topics and a link back to the library.

The browser prepares a local article or listing after a short hover or keyboard focus. On touchscreens it can also prepare the next step when its link comes into view. [Navigation](assets/app.js) uses low-priority requests for up to four distinct pages per document and skips filtered URLs, the in-app reader, and connections reporting data saving or 3G speeds and below. Links work normally even if a request fails.

## Local development

Use Node.js 22.14 or later and npm.

```sh
npm ci
npm run dev
```

Open [localhost](http://127.0.0.1:4321/) and refresh after editing. Run `npm run check` to test the content and build the site in `dist/`. For browser tests, run `npx playwright install chromium` once, then `npm run e2e`.

The homepage and topic pages share a [transparent illustration](assets/journal.webp) over Velity’s blue and amber background. When replacing it, keep the transparency and match the preload in [the page template](src/site.js) to the image in [the stylesheet](assets/style.css).

## Deployment

Cloudflare builds the `main` branch from the repository root with `npm run build`. The [build script](src/build.js) writes static files and feed headers to `dist/` and a routing manifest to `generated/routes.json`. The connected build then runs `npx wrangler deploy` to publish the assets and [Worker](src/worker.js) together. [Wrangler](wrangler.jsonc) serves matching files directly. Keep `assets_navigation_has_no_effect` enabled so unmatched browser navigations reach the Worker before the custom 404 page.

[Response headers](src/headers.js) let browsers reuse localized HTML for 60 seconds and shared assets for an hour. Language redirects and in-app responses remain uncached. Keep the blog’s own empty `Speculation-Rules` file in place. It prevents [Cloudflare Speed Brain](https://developers.cloudflare.com/speed/optimization/content/speed-brain/) from adding speculative requests that Cloudflare rejects on Worker routes. The [navigation tests](e2e/navigation.spec.js) check these rules and browser cache reuse.

Run `npm run check` and `npm run e2e` before pushing. To preview the built site with Cloudflare routing, run `npx wrangler dev --local`. Run `WRANGLER=1 npm run e2e` to test against the local Worker instead of the Node development server.

## Write an article

Create a folder under [posts/](posts/) using lowercase letters, digits and hyphens. The folder ID connects translations, related articles, bookmarks and series progress. Keep it stable.

For example, add `posts/bot/events/en.md`.

```md
---
title: Listen for bot events
description: Log the first event your Velity bot receives and check whether a second listener is handling the same event twice.
date: 2026-12-28
tags: [bot, events]
related: [bot/ilk-bot]
draft: true
---

Start with [your first bot](/bots/first-bot/) and add an event listener before signing in.
```

Place shared settings in `config.yml` beside the Markdown files. See the [first steps example](posts/baslangic/ilk-adimlar/config.yml).

```yaml
slug: events
cover: events
important: false
```

- Choose an English slug. The article folder name is the default. The example above publishes at `/bots/events-en/`. Its Turkish translation uses `/bots/events-tr/`. Set category paths, names and fallback artwork in [topics](src/content.js).
- Add a unique 1200 × 600 WebP cover to [assets/](assets/). Use its filename without the extension for `cover`. Cards, articles and social previews share this file. Keep the subject centered on midnight blue with cool highlights and a small amber accent. Covers named `field-*` use [Lucide](https://lucide.dev/) symbols and a compact banner in the article. The build ships the icon license alongside the images.
- Set `date` to the publication day in `YYYY-MM-DD` format. Use `updated` for later edits. Lower `order` values appear first on the same day. The default is 100.
- Write a distinct `description` for each published article in each language. It appears on cards, below the headline, in search metadata and in RSS. Use folder IDs for `related` and neutral paths such as `/bots/first-bot/` in Markdown. The build resolves internal links in the language of the article.
- Remove `draft: true` to publish on the next build. Future dates do not delay publication. Drafts committed to this public repository are visible on GitHub.

## Review a guide

Start with a task a reader can reproduce. Give the exact screen or command, a worked example, the expected result and a second case where the outcome changes. Link to the next decision in the text. Write a distinct search description in each language. Keep the publication date when revising an existing guide and set the same `updated` date in both files.

Keep executable snippets identical across translations. The tests compare JavaScript, TypeScript and shell blocks in both languages in order. The [quoted arguments example](posts/bot/quoted-options/en.md) includes a separate `check.mjs` that runs against the installed SDK without a bot key. For examples that change public content, explain the effect before the command and require an explicit switch such as `PUBLISH=yes`.

## Languages and links

Add `tr.md` alongside `en.md` with the same publication date, order and heading hierarchy. Translated headings use the English section IDs in document order. For example, [English](posts/bot/ilk-bot/en.md) and [Turkish](posts/bot/ilk-bot/tr.md) both use [the same installation link](https://blog.velity.app/bots/first-bot/#install-the-package).

When renaming an English section, preserve its published link by adding the old ID to the heading. For example, `## Open the checklist {#try-it}` keeps links ending in `#try-it` working in both languages. Use a unique lowercase slug and omit the marker from the translation. The visible heading also names the section in the article’s structured data.

| Neutral entry | English | Turkish |
| --- | --- | --- |
| `/` | `/home-en/` | `/home-tr/` |
| `/bots/` | `/bots-en/` | `/bots-tr/` |
| `/bots/page/2/` | `/bots/page/2-en/` | `/bots/page/2-tr/` |
| `/bots/first-bot/` | `/bots/first-bot-en/` | `/bots/first-bot-tr/` |

The [language resolver](src/routing.js) sends a temporary, non-cacheable redirect for known neutral paths. It uses the highest-priority supported language in `Accept-Language` and falls back to English. Explicit language links always open the requested edition. The [language menu](assets/app.js) keeps the current query and section when switching. The [legacy redirects](src/redirects.json) preserve links from earlier English and Turkish URL schemes.

The sitemap lists each published language separately. Every [page](src/site.js) has a self-referencing canonical URL, reciprocal `hreflang` links, English as `x-default`, and localized social metadata and structured data.

## Search and sharing

[Page metadata](src/seo.js) gives each article and listing its own title, description and canonical URL. Write a title, a short introduction with Markdown links and a standalone search description for each language in [collections](src/collections.js). The home description also appears in the corresponding RSS channel. The build checks introduction links and rejects missing article descriptions and duplicate descriptions within a language.

Link directly to the relevant section of a primary source when comparing APIs or describing platform-specific behavior. The article graph includes citations for documentation linked from the article body on the reference list in [seo.js](src/seo.js). Check both the link and the claim when adding a new source.

For a paginated listing, add an optional feature under the collection key using the article folder ID. Its summary and cover appear only when that article is on the page. Without a matching feature, the listing uses the collection label and the first article’s description and cover. Each article includes its cover in the sitemap and uses the publication or revision date for `lastmod`.

Cloudflare serves permanent redirects for old paths that need no section translation. Links with legacy section IDs use an HTML redirect so the browser can translate the fragment. JSON feeds and search indexes carry an HTTP `X-Robots-Tag` header. The browser sets `noindex` on searches, saved articles and custom sort views. These views share the underlying listing URL as their canonical address.

The [SEO tests](e2e/seo.spec.js) check each sitemap entry against the generated HTML, social cards, breadcrumbs and page contents. They also check that the selected language and RSS channel agree after a language switch.

## Series

List article folders in reading order in `posts/<topic>/series.yml`. See the [bot series](posts/bot/series.yml) for a complete example.

```yaml
- title: { tr: Node.js ile bot geliştirme, en: Building a bot with Node.js }
  sections:
    - title: { tr: İlk adımlar, en: First steps }
      posts: [ilk-bot, komutlar]
```

Each article can belong to one series. Include every step in each language the series supports. The build generates the outline and previous and next links.

For multi-section series, the chapter picker moves focus to the first article in the selected section. The outline comes before the article in the HTML so it can load without moving the title. It starts collapsed on mobile when JavaScript is enabled and opens beside the article on desktop.

## Recent articles

[recents.json](https://blog.velity.app/recents.json) and [recents](https://blog.velity.app/recents) list the latest 10 articles in publication order. Both languages use the same feed.

```json
[
  {
    "seo": "getting-started/first-steps",
    "url": "https://blog.velity.app/getting-started/first-steps/",
    "date": "2026-12-28",
    "important": false
  }
]
```

Set `important: true` in the shared configuration for in-app announcements. The flag defaults to `false` and does not change the publication date or feed order.

For a seven-day window, select the first unseen important item published today or in the previous six calendar days. The feed only covers the latest 10 articles. The app checks translation availability and folder IDs in `search.json` or `search.tr.json` and appends `VelityBlog/en` or `VelityBlog/tr` to the WebView user agent. The feed and search indexes keep neutral paths. For these WebView requests the Worker serves localized HTML at the original feed address so the app can verify the URL and record the read.

RSS links open the corresponding language directly and retain existing item identifiers. Each feed includes up to 50 articles in [English](https://blog.velity.app/rss.xml) and [Turkish](https://blog.velity.app/rss.tr.xml).
