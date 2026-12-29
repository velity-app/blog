---
title: "Why do I only get messages when I open Velity?"
description: "Ask a friend to send one direct message and one group message. If only the direct message triggers an alert, check whether you muted the group."
date: 2026-12-28
updated: 2026-12-29
order: 1250
related:
  - mesajlasma/mute
  - baslangic/messages-only
---

**Settings → Notifications → System Notification Permissions**

Allow notifications for Velity in phone settings. Return to the app, enable the main notification switch and check the message category. Disabled category switches become available when the main switch is on.

> Manage device notification settings directly

## Run a two-message test

Suppose you only see new messages when you open Velity. Write down which account should receive the alert. In Settings, confirm **Allow notifications** and **Messages and Chats**. Wait for each change to finish before moving to the next switch.

Put Velity in the background and ask for a test message in an unmuted chat. If only one group stays silent, inspect that group’s mute setting.

Now ask for a second, distinct message in the affected group. Use “blue” in the direct conversation and “green” in the group so you can identify the result even if the same friend sends both.

- **Blue only.** Review the [group mute](/messaging/mute/) before changing phone-wide settings.
- **Neither.** Open Velity. If both messages are there, recheck the system permission on this device. If the messages themselves are missing, verify the account and conversation first.
- **Both appear silently.** Delivery worked. Check sound settings on the device separately from [in-app effects](/getting-started/app-sounds/).

## If you need help

Record the device, test time, category and whether the messages appeared after opening the app. Those details are more useful than a screenshot of a private conversation.

## How do I get a fair result from the group test?

Ask for a new, ordinary group message. A direct reply to one of your messages or a mention of your exact @username can still alert you in a muted conversation. “Green” as a standalone message tests a different case from “@deniz green”.

If the standalone message stays quiet, open the group’s notification settings. Unmute the group, put Velity in the background again and ask for “green two” as a fresh message. If that one alerts you, you have isolated a conversation setting. Leave the system permission alone. If only the group alerts you, check the direct chat’s own mute setting too.
