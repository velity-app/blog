---
title: "Which bot gets my command in a Velity group?"
description: "Two bots offer /room in the same chat. Choose the right username, add the details the bot needs and check why the command menu might disappear."
date: 2026-12-29
order: 4
related: [groups/add-bot, bot/grup-etiketleri, groups/bot-permissions, bot/command-list]
---

Imagine two conference bots that both offer `/room`. The schedule bot, `@program`, looks up the room for a session. The venue bot, `@venue`, tells you which floor a room is on. If you want to find the photography workshop, you need the schedule bot first. Picking the first matching row can easily send you to the wrong one.

These are example names. The commands and required details depend on the [bots added to your group](/groups/add-bot/).

## Pick a recipient before sending

1. Start a new, empty text message in the group. Type `/` to see commands alongside the usernames of the bots that offer them.
2. Type `/ro` to narrow the list. Compare the usernames and descriptions on the two `/room` rows. Choose the one for `@program` that looks up a session by name.
3. Selecting a row places the command in the composer. You haven’t sent anything yet. If the bot expects a session name, add it after the command. Send `/room Photography workshop`.
4. If the reply says “Studio B”, type `/room` again. This time choose the row for `@venue` and supply the room name to find its floor.

If you already know the full username, [address the command directly](/bots/group-mentions/). The second lookup would be `/room@venue Studio B`. Leave no space before the @ sign. The message still appears in the group, so keep personal booking details out of it.

## When two commands look alike

If Velity asks you to pick a bot after you’ve typed `/room` and some details, tap the intended row and review the existing text before sending. You don’t need to start over. If you change the command name, check the recipient again because the choice applied to the earlier command.

Seeing `/room` and `/rooms` together is a different case. These are two distinct commands. The menu matches the beginning of the name as you type. A space after the full command tells the app you’re ready to enter its arguments.

## The schedule bot gives you a floor instead of a session

Compare what you asked with the kind of answer you received. “Second floor” suggests the venue lookup ran. “No session named Studio B” suggests you gave a room name to the schedule bot. Both replies can be correct for the bot that received the message.

Start a fresh message and make the two steps explicit. For this example, send `/room@program Photography workshop` first. Use the returned name exactly in `/room@venue Studio B`. If the schedule bot returns two rooms for a repeated workshop, check the start time with the organizer before looking up directions.

## If the menu is missing

- Editing a message or composing a photo caption? Keep that draft and try the command in a separate text message.
- If a bare `/` shows other commands, check the spelling in lowercase and ask a group admin which bot is installed.
- If the command appears but gets no answer, give the organizer the bot username, command name and time of the attempt. The developer can [check the registered commands](/bots/command-list/) against the running code. The bot can receive a selected command without permission to read the entire chat.
