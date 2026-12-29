---
title: "Should you pause your Velity bot for an update?"
description: "Pausing clears pending events and requires a new API key. For routine updates, call stop() and restart the receiver with its existing valid key."
date: 2026-12-28
updated: 2026-12-29
order: 1565
related:
  - bot/bot-slot
  - bot/rotate-key
---

**Pause bot** discards pending events and requires a new API key to resume. Use it when you intend to end the bot's current access and accept that loss. For a routine software update, first consider a controlled receiver restart.

## Plan a routine restart

Suppose a club bot handles event registrations. The [Node.js receiver](/bots/first-bot/) calls `stop()` on shutdown. That interrupts a waiting poll and lets a running handler finish. Allow the process to exit, deploy the update and start one receiver with the existing valid key.

Keep the interruption short. Delivery attempts have a limited lifetime of at most 15 minutes. An unacknowledged event may be delivered again, so check your own registration records before counting a second booking.

## Pause deliberately

1. Open **Settings → Bot** and select the correct username. Review any unfinished work in your own system. Record which requests you may need to reconcile manually.
2. Under **Access and security**, choose **Pause bot**. Read the warning about losing queued events before confirming.
3. Verify **New API key required**. Stop any receiver still attempting to connect with the invalid key.

## Bring the bot back

[Rotate the key](/bots/rotate-key/), update the deployment and start a fresh receiver. Send a new read-only command and check that one reply arrives. Compare the registration list with confirmations already sent. If a request is missing, ask the affected person to resubmit only after ruling out an existing booking.

To stop a bot messaging just your personal account, use [Message access](/bots/bot-contact/) instead.

## Reconcile the last three bookings

At 17:00 the desk has three requests in different states. Before reopening registration, compare the booking system with the confirmations that reached guests.

- **Aylin has a booking and a confirmation.** Leave both intact. Repeating the request could use a second seat.
- **Deniz has a booking but saw no reply.** Confirm the existing booking number through the agreed contact channel. Check for a failed reply before opening a new registration.
- **Ekin sent a request but has no booking.** Check pending writes and available seats first. Once the receiver is healthy, arrange one new request if the old one never completed.

A successful ping checks the current receiver. It cannot establish which earlier requests reached your database. For routine restarts, [handle repeated deliveries](/bots/retry-key/) before accepting new reservations.
