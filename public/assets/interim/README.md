# Interim source-derived assets

These assets are generated from the owner-provided reference sheets:

- `Pixel Art Fighting Game Sprite Sheet-1.png`
- `Retro Beat-’Em-Up Game Asset Sheet-2.png`

They are temporary integration prototypes, not final production artwork.

## Characters

The character source sheet has five character rows and four pose columns. The extraction script preserves the source row/column layout and produces one transparent 4-pose sheet per brother:

- Ari
- Ben
- Adam
- Natan
- Raffi

The sheets contain four supplied poses only. They do not contain complete, consistently authored idle, walk, run, jump, attack, hit, knockdown, and defeat animation sequences.

## Level 1 maids

The supplied `level-1-maids.jpeg` sheet is arranged in three rows and four poses:

- Mrs. Emma — Level 1 boss
- Maid 1 — Level 1 enemy
- Maid 2 — Level 1 enemy

Each row is extracted into a 4-pose source sheet, four individual pose PNGs, and an 8-frame atlas with mirrored left-facing copies. Near-white connected background areas are removed with transparency.

## Levels 2–4 enemies

The supplied `street-characters.jpeg`, `boardwalk-characters.jpeg`, and `arcade-characters.jpeg` sheets each use three character rows and four pose columns. The two upper rows are the regular enemy variants; the bottom row is the level boss:

- Level 2 — Street Skater, Street Cyclist, Street Lifeguard
- Level 3 — Boardwalk Surfer, Boardwalk Beachgoer, Boardwalk Lifeguard
- Level 4 — Arcade Employee, Arcade Teen, Arcade Bouncer

Each character is extracted into a four-pose sheet, four transparent pose PNGs, and an 8-frame atlas with mirrored left-facing copies. The attack-pose crop extends through source x=1040 so extended fists and held items are not clipped at the standard column boundary.

## Backgrounds

The four level panels are cropped from the lower half of the source sheet as:

- Blue Amber Hotel
- Cape May Streets
- Boardwalk
- Arcade

Each panel is provided at its source crop size (768×256) and as a 1280×720 prototype with aspect-ratio-preserving fit and neutral padding. The source panels include their title banners and are not seamless scrolling backgrounds.

## Regeneration

Run:

```sh
python3 scripts/extract_interim_assets.py
```

The script uses Pillow. For a clean isolated environment:

```sh
python3 -m venv /tmp/cmb-asset-venv
/tmp/cmb-asset-venv/bin/pip install Pillow
/tmp/cmb-asset-venv/bin/python3 scripts/extract_interim_assets.py
```
