---
title: "How to replace a lost or exposed Velity bot API key"
description: "Rotating the key immediately invalidates the old one. Update VELITY_BOT_TOKEN, restart the Node.js receiver and test a command without logging the key."
date: 2026-12-28
updated: 2026-12-29
order: 1555
related:
  - bot/ilk-bot
  - bot/bot-username
  - bot/pause-bot
  - bot/bot-slot
---

Rotating a key immediately revokes the previous one. There is no overlap in which both credentials work. Prepare the new receiver configuration before a planned rotation. If a key has been exposed, revoke it promptly and investigate where it appeared.

## Identify the affected bot

Imagine you run a public schedule bot and a separate test bot. In **Settings → Bot**, compare the full username with the deployment you intend to update. Check which service reads the credential and where that service gets it. A similarly named environment on your laptop may belong to the test bot.

## Replace the credential

1. Stop the old receiver and prevent an automatic restart with the old value. In the [Node.js example](/bots/first-bot/), Ctrl+C calls the client's stop handler.
2. Open **Access and security → Rotate key**. Read the username in the confirmation. Confirm only for the intended bot.
3. Use **Copy key** on the one-time screen and store the new value securely. Leaving the app can dismiss this screen. Keep the key out of chat, source code, screenshots and logs.
4. Update the deployment secret supplied as `VELITY_BOT_TOKEN` to the example. Start a fresh process. An existing SDK client cannot switch credentials during its lifetime.

## Verify the change without showing the key

Run one receiver. Check the username after it becomes ready and send an existing read-only command. On the test bot, `/ping` should return `pong`. Avoid replacing a production command list with the test script.

If the one-time value was lost, rotate again. If authentication still fails, inspect which secret version the running service loaded and review [connection events](/bots/connection-log/) without logging the token.

## Find a service still using the previous key

At 10:00 you replace the receiver’s credential. A test command succeeds at 10:02. At 11:00 an hourly publication job fails authentication. The command proves only that the receiver loaded the new version. Check the publication job’s secret reference, its environment and the time its process started.

Record the bot username, deployment name, secret **version label** and last successful check for each process. Reload the job with the current version. Before resuming a scheduled publication, check whether the previous attempt already produced a post and keep the [original publication key](/bots/publish-text/). That key identifies one submission and stays the same when you rotate the credential.
