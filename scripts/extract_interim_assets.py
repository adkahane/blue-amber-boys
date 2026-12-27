from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
REFERENCE_DIR = ROOT / "docs" / "asset_references"
OUTPUT_DIR = ROOT / "public" / "assets" / "interim"

SPRITE_SOURCE = REFERENCE_DIR / "Pixel Art Fighting Game Sprite Sheet-1.png"
BACKGROUND_SOURCE = REFERENCE_DIR / "Retro Beat-’Em-Up Game Asset Sheet-2.png"

CHARACTERS = ("ari", "ben", "adam", "natan", "raffi")


def extract_character_sheets() -> None:
    source = Image.open(SPRITE_SOURCE).convert("RGBA")
    character_dir = OUTPUT_DIR / "characters"
    character_dir.mkdir(parents=True, exist_ok=True)

    columns = 4
    rows = 5
    column_edges = [round(source.width * i / columns) for i in range(columns + 1)]
    row_edges = [round(source.height * i / rows) for i in range(rows + 1)]

    for row, character in enumerate(CHARACTERS):
        sheet = Image.new(
            "RGBA",
            (source.width, row_edges[row + 1] - row_edges[row]),
            (0, 0, 0, 0),
        )
        for column in range(columns):
            frame = source.crop(
                (
                    column_edges[column],
                    row_edges[row],
                    column_edges[column + 1],
                    row_edges[row + 1],
                )
            )
            sheet.paste(frame, (column_edges[column], 0), frame)
        sheet.save(character_dir / f"{character}-4-pose-sheet.png")


def extract_backgrounds() -> None:
    source = Image.open(BACKGROUND_SOURCE).convert("RGBA")
    background_dir = OUTPUT_DIR / "backgrounds"
    background_dir.mkdir(parents=True, exist_ok=True)

    panels = (
        ("blue-amber-hotel", 0, 0),
        ("cape-may-streets", 1, 0),
        ("boardwalk", 0, 1),
        ("arcade", 1, 1),
    )
    panel_width = source.width // 2
    panel_height = source.height // 2

    for name, column, row in panels:
        panel = source.crop(
            (
                column * panel_width,
                row * panel_height,
                (column + 1) * panel_width,
                (row + 1) * panel_height,
            )
        )
        panel.save(background_dir / f"{name}-source.png")
        panel.resize((1280, 720), Image.Resampling.LANCZOS).save(
            background_dir / f"{name}-1280x720.png"
        )


if __name__ == "__main__":
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    extract_character_sheets()
    extract_backgrounds()
