---
title: "Why is my Velity bot quota full after deletion?"
description: "The API key stops working when you confirm deletion. Wait for the bot to disappear from the list and the counter to drop before creating another one."
date: 2026-12-28
updated: 2026-12-29
order: 1595
related:
  - bot/pause-bot
  - bot/rotate-key
---

A slot becomes available when deletion finishes. The key stops working immediately after you confirm deletion, so the old bot can already be offline while the counter still shows a full account.

## Read the counter before removing anything

Open **Settings → Bot** under the account that owns the bot. Compare the used count with the displayed limit. If you see “3 / 3” for example, every slot is occupied. If it says “2 / 3” but creation is unavailable, check for a disabled service notice or an operation still running.

A paused bot still has a profile and occupies a slot. For a short interruption, [restart the receiver or pause the bot](/bots/pause-bot/). For a lost credential, [rotate the key](/bots/rotate-key/). Neither requires deleting an identity.

## Retire the correct bot

Imagine you have `studio_test_bot` and `studio_events_bot`. Verify which username appears in the club's group chats. Check which deployment uses the test identity and stop that receiver. Preserve your own configuration and any records you still need.

1. Select the unused bot and open **Delete bot**.
2. Compare the username in the permanent deletion warning with your notes. Cancel if the names differ.
3. Confirm only if you intend to retire this bot permanently. The action cannot be undone.

## Wait for capacity to return

Leave the list open while it refreshes or reopen the manager later. **Deleting** means cleanup is underway. Check that the old row has disappeared and the used count has dropped before [creating another bot](/bots/bot-username/). Do not delete a second bot just to speed up the first removal.

## What if you need a slot for a new version?

Suppose the studio plans to replace a timetable command on Friday. If the audience, public profile and bot identity stay the same, stage the new command logic with [offline command tests](/bots/test-commands/). Schedule a receiver restart and keep the previous build available. That update does not require a second public profile.

A second branch with its own identity is a different case. Plan the launch around the displayed capacity. If an old bot is being deleted, wait until the manager shows a free slot before promising a new username. An offline receiver alone tells you nothing about capacity.
