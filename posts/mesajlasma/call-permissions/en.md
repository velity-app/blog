---
title: "Why won’t a Velity video call start on iOS or Android?"
description: "Voice calls need microphone access. Video calls also need the camera. Test both separately and check when a warning refers to the other person’s privacy settings."
date: 2026-12-28
updated: 2026-12-29
order: 1252
related:
  - mesajlasma/call-audio
  - mesajlasma/voice
---

A voice call works, but starting a video call immediately brings up a permissions warning. Check camera access first. A video call needs both the microphone and camera, even when you intend to keep your microphone muted afterwards.

## Match permissions to the call

- **Voice call** requires microphone access. Camera access is unnecessary for a voice-only call.
- **Video call** requires both permissions. If you allowed the camera but declined the microphone, video can still fail to start.

## Test one change at a time

1. Open the phone’s settings for Velity. On iOS check the app’s microphone and camera access. On Android open its permissions and review the same two controls. Allow the access needed for the call type you want.
2. Return to a regular direct conversation with someone expecting the call. Choose **Voice call**. Confirm both people can hear one another.
3. If video is needed, end the voice call and try **Video call** with their agreement. A successful voice test narrows the second check to camera access or a video-specific issue.

## When the warning points elsewhere

A [pending message request](/messaging/pending/) can hide calling controls. A privacy warning refers to the recipient’s choices. Changing local permissions cannot override them. If the line is busy or the call was declined, agree on a different time. If it connects with sound in only one direction, [test the audio paths](/messaging/call-audio/).
