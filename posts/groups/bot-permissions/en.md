---
title: "Which permissions does your group bot need?"
description: "A bot can pin a schedule without reading every message. Set pinning, message deletion and member removal separately in Chat settings."
date: 2026-12-28
updated: 2026-12-29
order: 1193
related:
  - bot/ilk-bot
  - groups/add-bot
  - bot/grup-etiketleri
  - bot/moderator-pin
---

A schedule bot replies correctly to commands but cannot pin the week’s program. You can grant the pinning permission alone. Giving it broad reading access would change which messages it receives without solving the missing pin permission.

## Locate the correct bot

Open **Chat settings → Bot permissions** in the group. If there are several bots, expand the exact @username. The collapsed row summarizes its active permissions. If there is no list, [confirm a bot was added](/groups/add-bot/) to this conversation.

## Match each switch to a task

- **Read all eligible messages** lets the bot receive eligible group messages even when nobody addresses it. Discuss this change with members before enabling it.
- **Pin messages** is useful for a bot that implements a [pin command](/bots/moderator-pin/).
- **Delete messages** and **Remove members** are separate moderation powers. A bot cannot remove group admins or delete their messages.

## Test without disrupting the group

1. In a test group, enable pinning as an owner or admin. Wait for the update, then reopen the bot row and check the enabled count.
2. Send the documented command with harmless sample text. Check the pinned area and remove the test pin afterwards.
3. Leave the other permissions off. A switch allows an action but cannot teach the bot a new command. If nothing happens, check the implementation with the maintainer.

Disabled switches can indicate insufficient rights, a pending update or an error. When bots are disabled, existing grants may still be switched off while new ones cannot be added.

## What exactly did the bot pin?

The sample `/mark` bot checks the organizer’s account, then pins the command message for a day. If you send `/mark` as a reply to the timetable, the pin in this example still points to **the command**. Open it and read the original before concluding the test succeeded.

If the wrong item is pinned, changing **Read all eligible messages** won’t fix the target. Have an admin [pin the actual timetable](/messaging/pin-message/) and ask the developer which message their command selects. If another member gets no result while the organizer succeeds, check the bot’s caller rules before changing permissions for the group.
