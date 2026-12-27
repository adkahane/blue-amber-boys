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
