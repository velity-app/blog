---
title: "How to add a website to your Velity profile"
description: "Paste your published portfolio URL into Links. Velity shortens the label, so open it while signed out of your portfolio to check what visitors see."
date: 2026-12-28
updated: 2026-12-29
order: 1140
related:
  - baslangic/bio
  - baslangic/badges
  - baslangic/rename-user
  - baslangic/handle
---

**Profile → Edit profile → Links**

Paste the full address, including `https://`, into the URL field. Remove any private preview parameters. Save and tap the link on your profile.

## From the editing page to the public page

Imagine your [bio](/getting-started/bio/) says “See the ceramic collection”. The address in your browser leads to an editor where you can rearrange photographs. Open the published collection, then use the visitor address, for example `https://www.example.org/ceramics/`. Use your own public domain when saving.

1. Replace the existing value in Links. A personal profile has one address field. Pasting two addresses separated by a space will not create two buttons.
2. Save and inspect the label. Velity strips `https://`, the initial `www.` and trailing slashes for display, so `example.org/ceramics` is expected.
3. Tap the label. Compare both the domain and the path with what you meant to publish.

## If a visitor sees a permission request

Check the destination shown before continuing. Test it signed out of your portfolio service too. A page that only opens for its editor is a common cause of broken visitor links.

Fix access on the portfolio service or replace the address with a public landing page. To take the link down, clear the field, save and open Profile again. Remove any invitation pointing to the missing link in your bio.

## Why can a working address fail to save?

Velity checks both the destination and the label it builds from it. The destination must use HTTPS. The label can contain up to 40 characters. A working page with a long path can exceed that second limit.

For example, `https://www.example.org/ceramics/handmade-stoneware/spring-exhibition/` would display as `example.org/ceramics/handmade-stoneware/spring-exhibition`. The label is too long even after the prefix disappears. Use a shorter published address on your site, such as `https://example.org/spring/`, and test that it reaches the same exhibition. Cutting the long address off after 40 characters could send visitors to a missing page.
