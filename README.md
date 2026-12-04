# breakout_memory — CASSE-SITE: The Time Breaker

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Game
Level 1: break barriers, catch memory capsules, guess the year of 5 events (picked at random from the pool in `public/data/events.json`). 60 barriers, 8 hide memories, so missing a capsule is fine. 3 lives. Then: victory scene → "best of 2006–2026" reel → Future Archive (fictional 2027–2046 entries).

## Level 2 — Future Archive
The Future Archive contains a tree of topics, including Science, Informatics, Nature & Environment, Technology, Music, Artificial Intelligence, Medicine & Healthcare, and Space Exploration.

**Crash Button (Red Ball):** A visible, glowing red ball appears directly inside the Level 2 topic tree, alongside the other topics. It is a clickable interactive object, not a separate page or hidden button. When clicked, it triggers a spectacular website crash effect: the entire interface appears to shatter and explode into fragments, with dramatic particles, flashes, energy effects and realistic motion. The animation should feel as if the player has physically destroyed the digital museum.

## Where to edit
| What | File |
|---|---|
| Quiz events (need 5+, unique years 2006–2026) | `public/data/events.json` |
| Highlights reel | `public/data/highlights.json` |
| Future archive (fictional) | `public/data/futureArchive.json` |
| Memories needed, barrier grid | `src/config.js` |
| Game physics | `src/game/GameScene.js` |