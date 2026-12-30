# Cape May Brothers

**Cape May Brothers** is an original, browser-based 2D side-scrolling beat 'em up set in Cape May, New Jersey, in the late 1990s. Five brothers accumulated 50,000 arcade tickets and are determined to reach their favorite boardwalk arcade and claim a prize, even though their father has assigned them chores at the family's motel.

The planned game has four levels: the Blue Amber Hotel, Cape May streets, the boardwalk, and the arcade. The project is being developed incrementally for static local hosting.

## Project status

Milestones 1–3 are implemented as a reviewable prototype:

- **Milestone 1 — Project foundation:** complete
- **Milestone 2 — Title, character selection, and initial gameplay:** complete
- **Milestone 3 — Playable character, movement, and basic combat:** complete
- **Milestone 4 — Basic maid enemy:** prototype complete
- **Milestone 5 — First scrolling motel level:** prototype complete

The current flow is **Boot → Title → Character Selection → Blue Amber Hotel gameplay prototype**.

Milestone 3 includes arrow/WASD movement, up/down lane movement, jumping, J/X attack input, world bounds, camera follow, collision obstacles, health/damage feedback, and a practice target. Touchscreen devices also have on-screen movement, jump, attack, start, and music-mute controls beneath the game. The brother and motel-room assets are part of the game's asset set.

## Technology

- JavaScript ES modules
- [Phaser 4](https://phaser.io/)
- [Vite](https://vite.dev/)
- Browser `localStorage` for planned local high scores
- No backend or external runtime services

## Requirements

Use Node.js 20.19+ or 22.12+. A compatible Node runtime is required for Vite 8.

## Getting started

Install dependencies:

```sh
npm install
```

Start the development server:

```sh
npm run dev
```

Vite prints the local URL when the server is ready, typically `http://localhost:5173/`.

Create a production build:

```sh
npm run build
```

The static output is written to `dist/`. Preview that output locally with:

```sh
npm run preview
```

## Project structure

```text
.
├── docs/
│   ├── art-direction.md
│   └── asset_references/
├── index.html
├── package.json
├── public/
│   └── assets/
│       ├── backgrounds/
│       └── characters/
│           ├── brothers/<character>/
│           ├── npc/<character>/
│           └── sources/
├── scripts/
│   └── extract_game_assets.py
└── src/
    ├── config/
    │   ├── characters.js
    │   └── gameConfig.js
    ├── scenes/
    │   ├── BootScene.js
    │   ├── CharacterSelectScene.js
    │   ├── GameScene.js
    │   └── TitleScene.js
    ├── main.js
    └── styles.css
```

The Milestone 3 folder structure remains intentionally small. It will expand for combat, enemies, levels, UI, audio, and shared game systems in later milestones.

## Planned features

- Five distinct selectable brothers
- Side-scrolling movement and camera
- Jumping, light/heavy attacks, combos, specials, grabbing, throwing, and dodging
- Enemy AI and boss encounters
- Environmental interactions and pickups
- Scoring and ticket tracking
- Character and prize selection
- Pause, game-over, high-score, ending, and credits screens
- Local co-op for up to four players

## Reference assets

Owner-supplied or copied reference materials may be stored in [docs/asset_references](docs/asset_references). Temporary geometric or pixel-art placeholders are suitable for early development. Production artwork should be original and consistent; supplied historical and family references are not stock artwork.

All game assets intended for the finished project should be served locally, with no external runtime dependencies or cloud services.

See [docs/art-direction.md](docs/art-direction.md) for the authoritative permanent visual direction and approval gates for future artwork.

See [docs/milestones-1-3.md](docs/milestones-1-3.md) for the implemented scope and known limitations through Milestone 3.

The character and background assets are documented in [public/assets/README.md](public/assets/README.md):

- Five brothers each have a normalized 320×320-per-frame 4-pose atlas.
- The only supplied character poses are idle/movement/attack/hit-style candidates; complete animation sequences are not present.
- The motel-room-double image is used as the Level 1 room art. Level 1 uses five 1280px-wide room screens; clearing a room and reaching the far right transports the player to the far left of the next room.
- The level panels are not seamless scrolling backgrounds.

## Controls

- **Title:** Enter or START GAME
- **Character selection:** No player is assigned initially. The first keyboard/mouse input or controller Start joins as Player 1; each controller can press Start to join, then players choose different brothers and confirm with Enter/A
- **Gameplay:** Player 1 uses arrows or WASD to move, Up/Down to change lane depth, Space to jump, and J/X to attack; joined controllers use the left stick/D-pad to move, A to jump, and X/Y to attack

## Milestones 1–3 checklist

- Phaser 4 and Vite foundation runs locally
- Title, character selection, and gameplay scenes are registered and connected
- All five brothers are available in selection and carry their ID into gameplay
- Character attributes are centralized in `src/config/characters.js`
- The hotel gameplay prototype has a HUD, world bounds, camera follow, obstacles, and a practice target
- Supplied brother art and motel-room-double image are loaded through the BootScene
- Character atlases include mirrored left-facing pose copies
- `npm run build` is expected to pass

Known prototype limitations: no enemy AI or maid yet, no final combat/animation states, no complete scrolling motel level, and no final production environment or character sheets.

## Development milestones

1. Project foundation — complete
2. Title, character selection, and initial gameplay screens — complete
3. Playable character movement and basic combat — complete
4. Basic maid enemy — prototype complete
5. First scrolling motel level — prototype complete
6. Full game production
7. Raspberry Pi/local-network deployment

Future milestones should be implemented incrementally and checked before proceeding to the next milestone.
