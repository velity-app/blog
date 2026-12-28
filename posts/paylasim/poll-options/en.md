---
title: Fix a poll that won’t publish
description: Catch duplicate answers hidden by spaces or capitalization.
date: 2026-12-28
order: 1074
related:
  - paylasim/poll-results
  - paylasim/poll-time
  - paylasim/feed-poll
---

**New post → Edit poll**

Review each choice, keeping it within 60 characters. Replace “Park” and “park ” with distinct places like “North park” and “West park”. Remove any unused blank choice.

Check the question itself for visible text and remove conflicting media. A valid list of answers cannot make an empty question publishable.
