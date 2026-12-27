# Cape May Brothers

**Cape May Brothers** is an original, browser-based 2D side-scrolling beat 'em up set in Cape May, New Jersey, in the late 1990s. Five brothers accumulated 50,000 arcade tickets and are determined to reach their favorite boardwalk arcade and claim a prize, even though their father has assigned them chores at the family's motel.

The planned game has four levels: the Blue Amber Hotel, Cape May streets, the boardwalk, and the arcade. The project is being developed incrementally for static local hosting.

## Project status

The repository currently contains the Milestone 1 foundation:

- A Vite project for local development and static builds
- Phaser 4 integration
- A basic browser entry point
- A placeholder boot scene
- Modular source folders for configuration and scenes

Additional screens and gameplay systems have not yet been implemented.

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
│   └── asset_references/
├── index.html
├── package.json
└── src/
    ├── config/
    │   └── gameConfig.js
    ├── scenes/
    │   └── BootScene.js
    ├── main.js
    └── styles.css
```

The initial folder structure will expand to include characters, combat, enemies, levels, UI, audio, and game-system modules as milestones are completed.

## Planned features

- Five distinct selectable brothers
- Side-scrolling movement and camera
- Jumping, light/heavy attacks, combos, specials, grabbing, throwing, and dodging
- Enemy AI and boss encounters
- Environmental interactions and pickups
- Scoring and ticket tracking
- Character and prize selection
- Pause, game-over, high-score, ending, and credits screens
- Architecture for eventual cooperative play

## Reference assets

Owner-supplied or copied reference materials may be stored in [docs/asset_references](docs/asset_references). Temporary geometric or pixel-art placeholders are suitable for early development. Production artwork should be original and consistent; supplied historical and family references are not stock artwork.

All game assets intended for the finished project should be served locally, with no external runtime dependencies or cloud services.

See [docs/art-direction.md](docs/art-direction.md) for the authoritative permanent visual direction and approval gates for future artwork.

## Development milestones

1. Project foundation — complete
2. Title, character selection, and initial gameplay screens
3. Playable character movement and basic combat
4. Basic maid enemy
5. First scrolling motel level
6. Full game production
7. Raspberry Pi/local-network deployment

Future milestones should be implemented incrementally and checked before proceeding to the next milestone.
