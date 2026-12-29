---
title: "How to add a bot to a Velity group and test a command"
description: "Add the bot by username and type “/” to pick a command. By default, the bot receives commands, mentions and replies addressed to it."
date: 2026-12-28
updated: 2026-12-29
order: 1183
related:
  - bot/ilk-bot
  - groups/bot-permissions
  - bot/grup-etiketleri
  - bot/bot-contact
---

A club wants a timetable bot. Members should be able to request the next event without forwarding every conversation to the bot. Start with default access and ask the bot maintainer which command is safe to test.

## Add the bot after creating the group

1. Check that bots are available on your account. Use an existing group where you are the owner or an admin. A new group needs at least one other person before you can add a bot.
2. In **Group info → Add member**, search for the exact bot username. Check the account against the name supplied by its maintainer before confirming.
3. Return to the group. Tell members which bot joined, what it does and which information they should include when addressing it.

## Try an addressed command

Type **/** in the message field. If the bot offers a schedule command, select it from the list, check the bot’s username and send the text without an attachment. For a bot built with the [first bot example](/bots/first-bot/), use the command registered in that example.

Now compare an ordinary “When do we meet?” message. Default access covers directed commands, mentions and replies. Silence on general conversation can therefore be expected. A reply also depends on what the developer implemented.

## Three checks before the first club meeting

Suppose the maintainer tells you the example command `/next` should return “Thursday · 18:30 · Court 2”.

1. **Check the source.** Compare the reply with the timetable. If the bot gives last week’s court, ask the maintainer to update its schedule. Changing access won’t correct its data.
2. **Check the recipient.** If two bots offer the same shortcut, [choose the timetable bot by username](/groups/choose-command/). Repeat the lookup with the same text.
3. **Check the audience.** Ask a member to find the answer in the group before relying on it. Put the final schedule in a [pinned notice](/messaging/pin-message/) so nobody needs to run a command to get to the right court.

## If the command fails

Check membership, posting restrictions and the selected command first. Ask the maintainer whether the bot is running and the command is registered. Review [bot permissions](/groups/bot-permissions/) only when a specific task needs extra access.
