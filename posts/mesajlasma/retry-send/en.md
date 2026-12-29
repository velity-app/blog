---
title: "How to retry a failed message without sending it twice"
description: "“Waiting to send” means the message is still in the queue. If it changes to “Not sent”, reconnect and tap the original message once to try again."
date: 2026-12-28
updated: 2026-12-29
order: 1042
related:
  - mesajlasma/pending
  - mesajlasma/accept-request
---

You send “Order two boxes” as your train enters a tunnel. Typing the instruction again when the signal returns could leave the team with four boxes. Check the original bubble before writing a second message.

## Decide whether to retry

- **Waiting to send** means the message is queued. Let the connection recover and wait for the state to change.
- **Not sent** identifies a failed attempt. The failed bubble offers a retry.
- **Sent** means the send completed. A missing [read receipt](/privacy/read-receipts/) alone gives you no reason to repeat it.

## Use the original bubble

1. Restore a stable connection. Reopen the correct conversation and check the latest messages for an existing copy.
2. Tap the failed message once when it says to retry. Velity can reuse the queued message’s original identifier. Typing the same words creates a separate message.
3. Wait for sending to finish. For audio, let any current upload complete before retrying. Check that only one copy appears in the conversation.

For a time-sensitive instruction, check whether it is still valid before retrying. A lunch order stuck at 11:30 might reach the kitchen after the service closes. Confirm the deadline before sending that order again.

## If the problem persists

Check for a [pending message request](/messaging/pending/), a group [posting restriction](/groups/announcements/) or an unsupported [document format](/messaging/document/). These require different actions from reconnecting.

If two copies have already arrived, [reply to the instruction](/messaging/reply/) with “Two boxes total, please confirm before ordering.” That clarifies the quantity even if a colleague already saw both notifications.
