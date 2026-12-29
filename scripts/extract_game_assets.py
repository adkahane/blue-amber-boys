from pathlib import Path
from typing import Sequence

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
REFERENCE_DIR = ROOT / "docs" / "asset_references"
OUTPUT_DIR = ROOT / "public" / "assets"

SPRITE_SOURCE = REFERENCE_DIR / "Pixel Art Fighting Game Sprite Sheet-1.png"
BACKGROUND_SOURCE = REFERENCE_DIR / "Retro Beat-’Em-Up Game Asset Sheet-2.png"

CHARACTERS = ("ari", "ben", "adam", "natan", "raffi")
MAID_CHARACTERS = ("mrs-emma", "maid-1", "maid-2")
LEVEL_ENEMY_SHEETS = (
    (
        "street-characters.jpeg",
        ("street-skater", "street-cyclist", "street-lifeguard"),
    ),
    (
        "boardwalk-characters.jpeg",
        ("boardwalk-surfer", "boardwalk-beachgoer", "boardwalk-lifeguard"),
    ),
    (
        "arcade-characters.jpeg",
        ("arcade-employee", "arcade-teen", "arcade-bouncer"),
    ),
)
POSE_COLUMN_EDGES = (0, 336, 672, 1040, 1344)


def character_output_dir(character: str) -> Path:
    group = "brothers" if character in CHARACTERS else "npc"
    return OUTPUT_DIR / "characters" / group / character


def extract_character_sheets() -> None:
    source = Image.open(SPRITE_SOURCE).convert("RGBA")

    columns = 4
    rows = 5
    column_edges = [0, round(source.width / columns), round(source.width * 2 / columns), 980, source.width]
    row_edges = [round(source.height * i / rows) for i in range(rows + 1)]

    for row, character in enumerate(CHARACTERS):
        character_dir = character_output_dir(character)
        character_dir.mkdir(parents=True, exist_ok=True)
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


def remove_near_white_background(image: Image.Image) -> Image.Image:
    rgb = image.convert("RGB")
    pixels = rgb.load()
    near_white = [
        [False] * rgb.width for _ in range(rgb.height)
    ]
    for y in range(rgb.height):
        for x in range(rgb.width):
            r, g, b = pixels[x, y]
            if min(r, g, b) >= 238 and max(r, g, b) - min(r, g, b) <= 18:
                near_white[y][x] = True

    from collections import deque

    connected = set()
    queue = deque()
    for x in range(rgb.width):
        if near_white[0][x]:
            queue.append((x, 0))
        if near_white[rgb.height - 1][x]:
            queue.append((x, rgb.height - 1))
    for y in range(rgb.height):
        if near_white[y][0]:
            queue.append((0, y))
        if near_white[y][rgb.width - 1]:
            queue.append((rgb.width - 1, y))

    while queue:
        x, y = queue.popleft()
        if (x, y) in connected:
            continue
        connected.add((x, y))
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < rgb.width and 0 <= ny < rgb.height and near_white[ny][nx] and (nx, ny) not in connected:
                queue.append((nx, ny))

    output = rgb.convert("RGBA")
    alpha = output.getchannel("A")
    alpha_pixels = alpha.load()
    for x, y in connected:
        alpha_pixels[x, y] = 0
    output.putalpha(alpha)
    return output


def extract_maid_sheets() -> None:
    source_path = OUTPUT_DIR / "characters" / "sources" / "level-1-maids.jpeg"
    if not source_path.exists():
        source_path = REFERENCE_DIR / "level-1-maids.jpeg"
    if not source_path.exists():
        raise FileNotFoundError("level-1-maids.jpeg reference was not found")

    source = Image.open(source_path).convert("RGB")
    column_edges = [0, round(source.width / 4), round(source.width * 2 / 4), 1040, source.width]
    extract_pose_rows(
        source,
        MAID_CHARACTERS,
        column_edges,
        [round(source.height * i / 3) for i in range(4)],
    )


def extract_pose_rows(
    source: Image.Image,
    characters: tuple[str, ...],
    column_edges: Sequence[int],
    row_edges: Sequence[int],
) -> None:
    for row, character in enumerate(characters):
        character_dir = character_output_dir(character)
        character_dir.mkdir(parents=True, exist_ok=True)
        normalized_frames = []
        for column in range(4):
            frame = source.crop((
                column_edges[column],
                row_edges[row],
                column_edges[column + 1],
                row_edges[row + 1],
            ))
            frame = remove_near_white_background(frame)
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


def extract_level_enemy_sheets() -> None:
    source_dir = OUTPUT_DIR / "characters" / "sources"
    for filename, characters in LEVEL_ENEMY_SHEETS:
        source_path = source_dir / filename
        if not source_path.exists():
            raise FileNotFoundError(f"{filename} reference was not found in {source_dir}")
        source = Image.open(source_path).convert("RGB")
        row_edges = [round(source.height * i / 3) for i in range(4)]
        extract_pose_rows(source, characters, POSE_COLUMN_EDGES, row_edges)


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
    extract_maid_sheets()
    extract_level_enemy_sheets()
    extract_backgrounds()
