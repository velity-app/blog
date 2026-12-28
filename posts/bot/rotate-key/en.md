---
title: Replace a lost bot key
description: Restore the receiver without leaving an old process retrying.
date: 2026-12-28
order: 1555
related:
  - bot/ilk-bot
  - bot/bot-username
  - bot/pause-bot
  - bot/bot-slot
---

**Settings → Bot → Rotate key**

Verify the bot username and stop the receiver. Rotate its key and save the newly shown value in your secret manager before closing the panel.

> **In the app** · This key is shown once. Save it securely before closing.

Update the process environment and start one receiver. Check a harmless command. A missing one-time value requires another rotation.
