# Cape May Brothers — Milestones 1–3 Status

This document records the implemented scope through Milestone 3. It is descriptive status, not authorization to begin later milestones.

## Milestone 1 — Project foundation

Status: complete.

- Vite development/build tooling
- Phaser 4 browser configuration
- Modular scene and configuration folders
- Working browser entry point
- Static asset layout

## Milestone 2 — Title, character selection, and initial gameplay

Status: complete.

- Boot, Title, Character Select, and Game scenes
- Enter and mouse title transitions
- Five-character mouse and keyboard selection
- Selected character details and attributes
- Character ID passed through scene data
- Initial motel gameplay scene and HUD

The character attribute source is `src/config/characters.js`.

## Milestone 3 — Playable character, movement, and basic combat

Status: complete as a prototype.

- Arcade physics configuration
- Arrow/WASD four-directional/lane movement
- Jumping
- J/X attack input
- Attack cooldown and practice-target damage
- Health/damage feedback
- World bounds
- Explicit obstacle collision response and visible collision status
- Collision obstacles
- Obstacles can be avoided by changing depth/lane or by jumping
- Camera follow
- Fixed scroll-factor HUD
- Interim supplied brother sprites and motel-room-double background

## Interim art integration

The owner-supplied character and level sheets are source references and temporary integration assets:

- `public/assets/interim/characters/*-4-pose-atlas.png`
- `public/assets/interim/backgrounds/motel_room_double.jpeg`
- `public/assets/interim/asset-manifest.json`

The 320×320 atlases contain four supplied poses, not complete production animation sequences. Pose/state mappings are provisional and should be reviewed before final animation production.

The motel-room-double image is an interim room reference/prototype, not a final seamless environment. It is repeated as Level 1 room sections for progression testing.

## Not yet implemented

Milestone 3 does not authorize or include Milestone 4 or later work:

- Maid enemy implementation
- Enemy AI and damage reactions
- Defeat animations
- Complete walk, jump, attack, hit, knockdown, and defeat animation sets
- Full scrolling motel level
- Finished Level 1 environment

## Verification

Run:

```sh
npm run build
npm run dev
```

Smoke-test Boot → Title → Character Selection → gameplay and review the interim assets at desktop resolution.
