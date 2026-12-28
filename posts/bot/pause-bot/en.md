---
title: Pause a bot during maintenance
description: Understand what happens to pending events and the old key.
date: 2026-12-28
order: 1565
related:
  - bot/bot-slot
  - bot/rotate-key
---

**Settings → Bot → Pause bot**

For a routine restart, stop the process cleanly. The management panel’s Pause action discards pending events. Verify the bot and confirm only when that loss is acceptable.

> **In the app** · New API key required

To resume, rotate the key and update the receiver configuration. Test a new event rather than waiting for discarded events to return.
