---
title: "Velity bot username rules and profile examples"
description: "Pick a username of 3–30 characters using lowercase a–z, digits and underscores. Check the display name and links before the bot’s profile goes public."
date: 2026-12-28
updated: 2026-12-29
order: 1585
related:
  - bot/ilk-bot
  - bot/rotate-key
  - bot/avatar
  - bot/publish-image
---

A bot becomes public when you create it, even if its code has never run. Choose a name people can recognize in a group mention and a username they can type without guessing the spelling.

## Check the username and display name separately

Suppose your pottery studio wants a schedule bot. Use **Çınar Studio Schedule** as the display name and try `cinar_schedule_bot` for the username. Enter the username without @. Use **3–30 characters** drawn from lowercase a–z, digits and underscores.

“Çınar Schedule” contains spaces and letters outside that range. `cinar-schedule` contains a hyphen. `support` is reserved even though the characters are valid. If your preferred name is taken, try a distinctive branch name like `cinar_pier_bot`.

## Build a profile people can verify

1. Open **Settings → Bot → Create bot** with Bot API access enabled. Check [available bot slots](/bots/bot-slot/) first.
2. Write a description within 300 characters. For example, “Lists workshop times for Çınar Pier. Bookings are handled at the studio.” State what people can actually do.
3. Add up to five distinct HTTPS links. Check the destination and remove duplicate addresses. Never include private access links or credentials.
4. Choose **Continue**. On the review screen, compare the username, description and links with the identity you intend to announce.

## Verify the bot after creation

Create the bot and store the one-time API key securely. Open its profile and check the public details. Run the [receiver on your own infrastructure](/bots/first-bot/) and test a harmless command before inviting people to use it.

## Test the name where people will use it

Before creation, write a sample instruction using the proposed username, for example “Ask @cinar_pier_bot for Saturday’s hours.” Hand it to someone who knows the studio but has never seen the bot. Can they tell which branch it serves and whether it takes bookings?

If both the test bot and the public bot are called **Çınar Schedule**, put the branch in the public display name and clearly label the test profile. After creation, open the mention from a test group where the bot has been added. Compare the username and links with the announcement before distributing it. When two bots offer the same command, show readers [how to choose the intended bot](/groups/choose-command/).
