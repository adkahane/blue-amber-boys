# Game assets

These game assets are generated from the owner-provided art sheets:

- `Pixel Art Fighting Game Sprite Sheet-1.png`
- `Retro Beat-’Em-Up Game Asset Sheet-2.png`

## `characters/brothers/` and `characters/npc/`

Each character has a dedicated directory, grouping the brothers under `characters/brothers/` and all non-player characters under `characters/npc/`. The character source sheet has five character rows and four pose columns. The extraction script preserves the source row/column layout and produces one transparent 4-pose sheet per brother:

- Ari
- Ben
- Adam
- Natan
- Raffi

The sheets contain four supplied poses only. Additional animation sprites can be added to that character's directory as the game grows.

The shared character source sheets are kept in `characters/sources/`.

## `backgrounds/`

This folder contains the level art used by the game, including the motel-room, street, boardwalk, and arcade images. The generated level panels retain their title banners and are not seamless scrolling backgrounds.

Each character is extracted into a four-pose source sheet, four individual pose PNGs, and an 8-frame atlas with mirrored left-facing copies. Near-white connected background areas are removed with transparency for the Level 1 maids and Level 2–4 characters.

## Regeneration

Run:

```sh
python3 scripts/extract_game_assets.py
```

The script uses Pillow. For a clean isolated environment:

```sh
python3 -m venv /tmp/cmb-asset-venv
/tmp/cmb-asset-venv/bin/pip install Pillow
/tmp/cmb-asset-venv/bin/python3 scripts/extract_game_assets.py
```
