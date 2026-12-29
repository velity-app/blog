---
title: "Reply when a Velity bot is tagged in a comment"
description: "Read the post attached to a commentMention event, count its media files and send the answer back to the discussion where the question was asked."
date: 2026-12-28
updated: 2026-12-29
order: 1265
related:
  - bot/community-replies
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

Someone looking through a photo journal asks how many files are attached. The mention already carries the post that prompted the question. Counting that post’s media avoids accidentally answering about the author’s latest upload.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Handle a commentMention event {#implementation}

`comment-reply-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Comments] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('commentMention', (c) =>
  c.send('Media items in this post: ' + c.post.media.length),
)
await bot.login(token)
```

## Check the attachment count in the reply {#try-it}

```sh
node comment-reply-bot.mjs
```

Mention the bot under an accessible public post. Check the attachment count in the reply. Visibility is checked again at send time. A comment mention permits one thread response and grants no private chat access.

## Try two posts by the same author

Start with a public text post and another containing two pictures. Mention the bot in a comment under each. Expect `Media items in this post: 0` and `Media items in this post: 2` in the corresponding threads. Extra comments should not increase the number. It comes from `c.post.media.length`.

If you want to include both the count and a short explanation, compose them before calling `c.send`. The mention provides a single opportunity to respond.

## A mention arrived but the reply failed

Check whether the original post remains accessible and whether another handler already answered. If visibility changed while the bot was processing, stop there. Do not move the response to an unrelated thread. To read existing discussion separately, use the [community replies example](/bots/community-replies/).

## Answer a narrow question without echoing the comment

A visitor tags the bot under a post with one clip. The current response gives a count without saying what was counted. Replace the listener with this version to distinguish an empty post attachment list from an attached item.

```js
bot.on('commentMention', c => {
  const count = c.post.media.length
  if (!count) return c.send('This post has no media attachments.')
  return c.send(count === 1 ? 'One media attachment.' : count + ' media attachments.')
})
```

Test a text post, a single clip and a two-image post. Expect three different sentences. This needs no media download and repeats none of the visitor’s words. If the real question is about the contents of a picture, the count alone cannot answer it. Describe that limit in the bot’s [public profile](/bots/bot-username/).
