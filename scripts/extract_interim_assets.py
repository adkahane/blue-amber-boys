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
    column_edges = [0, round(source.width / columns), round(source.width * 2 / columns), 980, source.width]
    row_edges = [round(source.height * i / rows) for i in range(rows + 1)]

    for row, character in enumerate(CHARACTERS):
        normalized_frames = []
        for column in range(columns):
            frame = source.crop(
                (
                    column_edges[column],
                    row_edges[row],
                    column_edges[column + 1],
                    row_edges[row + 1],
                )
            )
            alpha = frame.getchannel("A").point(lambda value: 255 if value > 16 else 0)
            bounds = alpha.getbbox()
            if bounds:
                frame = frame.crop(bounds)

            normalized = Image.new("RGBA", (380, 380), (0, 0, 0, 0))
            x = (380 - frame.width) // 2
            y = 376 - frame.height
            normalized.paste(frame, (x, y), frame)
            normalized.save(character_dir / f"{character}-pose-{column + 1}.png")
            normalized_frames.append(normalized)

        mirrored_frames = [frame.transpose(Image.Transpose.FLIP_LEFT_RIGHT) for frame in normalized_frames]
        atlas = Image.new("RGBA", (3040, 380), (0, 0, 0, 0))
        for column, frame in enumerate(normalized_frames + mirrored_frames):
            atlas.paste(frame, (column * 380, 0), frame)
        atlas.save(character_dir / f"{character}-4-pose-atlas.png")
        source_row = source.crop((0, row_edges[row], source.width, row_edges[row + 1]))
        source_row.save(character_dir / f"{character}-4-pose-sheet.png")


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
    panel_height = (source.height - 512) // 2
    level_start_y = 512

    for name, column, row in panels:
        panel = source.crop(
            (
                column * panel_width,
                level_start_y + row * panel_height,
                (column + 1) * panel_width,
                level_start_y + (row + 1) * panel_height,
            )
        )
        panel.save(background_dir / f"{name}-source.png")
        prototype = Image.new("RGBA", (1280, 720), (248, 238, 225, 255))
        fitted = panel.copy()
        fitted.thumbnail((1280, 720), Image.Resampling.LANCZOS)
        prototype.paste(fitted, ((1280 - fitted.width) // 2, (720 - fitted.height) // 2))
        prototype.save(background_dir / f"{name}-1280x720.png")


if __name__ == "__main__":
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    extract_character_sheets()
    extract_backgrounds()
