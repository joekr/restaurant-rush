# Restaurant Rush! — Kids Restaurant Game

## Development Guidelines

- Commit all changes to git as you work. Don't batch up large amounts of work — commit at natural checkpoints.
- Phaser 3 via CDN. No build tools. Open index.html to play.
- Target audience: kids 6-12. Keep it simple, colorful, fun.

## Tech Stack

- HTML5 + Phaser 3 (CDN)
- All textures generated programmatically in BootScene (no image files)
- Music generated via Web Audio API (no audio files)
- No build tools, no npm, no bundler

## Game Overview

Top-down restaurant game. Player is a waiter taking orders, delivering food, earning money.

## Core Systems

- **Waiter (player)**: WASD/arrows/click-to-move. Space to interact or fight robbers.
- **Customers**: Spawn at door, sit at tables, order food. Two patience timers: order (12s) and delivery (20s). Leave if timer expires. Green+green = 50% speed bonus tip.
- **Kitchen**: Orders cook automatically. Ready food appears on counter. Click counter to pick up.
- **Money**: Earn from serving. Game over at $0. Starting money: $30.
- **Day cycle**: 60s per day. Shop between days.
- **AI Waiters**: Up to 3 hirable. Autonomous state machine (idle → move → act). Slower than player (150 vs 250 speed).
- **Robber**: Random spawn when 2+ customers seated. Steals $5/sec. Press Space 3x to chase away. Security guards auto-handle if hired.
- **Security Guards**: Up to 2 hirable. Auto-chase robbers with staggered hits.
- **Boy/Girl selection**: Choose character on main menu. Persists across days.

## Shop (between days)

- Indoor tables (up to 4 total, 2 starting)
- Patio ($60, comes with 1 table, up to 4 patio tables)
- Staff: AI waiters ($40/$70/$110)
- Security guards ($60/$100)
- Food: Sushi ($50), Taco ($40), Cake ($80)
- Wallpaper: 8 colors, equip/buy system

## File Structure

- `index.html` — entry point
- `js/constants.js` — all game constants, colors, layout
- `js/music.js` — MusicManager + 6 procedural tracks
- `js/game.js` — Phaser config
- `js/scenes/BootScene.js` — generates all textures (characters, furniture, robber, security)
- `js/scenes/MenuScene.js` — main menu, music picker, character selection
- `js/scenes/CutsceneScene.js` — 4-slide intro story
- `js/scenes/GameScene.js` — main gameplay (restaurant, customers, AI, robber, kitchen)
- `js/scenes/ShopScene.js` — between-day shop (scrollable)
- `js/scenes/GameOverScene.js` — game over screen

## Art Style

Currently anime/chibi: big heads, sparkly eyes, pastel colors, rounded shapes. Has been through multiple style iterations (cartoony → doodle → anime chibi).

## Data Flow

All game state passes between scenes via Phaser scene data: money, day, ownedTables, unlockedFood, wallpaper, ownedWallpapers, gameTrack, character, hiredWaiters, hiredSecurity, hasPatio, patioTables.

## Known Patterns

- Scene transition guards: always check `this.scene.isActive()` and null checks in delayed callbacks
- `dayEnding` flag prevents duplicate endDay calls
- Robber cleaned up on day end
- Customer textures: `customer0` through `customer11` (12 variants)
