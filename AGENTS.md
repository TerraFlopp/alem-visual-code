# Project rules

- Do not add `vercel.json` or a hand-written `api/` server adapter: the build auto-detects Vercel and emits its native output, and a custom adapter overrides it and crashes the function.
- Store uploaded portfolio videos in the private `portfolio-videos` bucket and persist stable file references; use expiring signed playback URLs with read policies scoped to published portfolio records, so unlisted uploads remain private.
