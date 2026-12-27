# Cape May Brothers — Permanent Art Direction

This document is the authoritative visual reference for Cape May Brothers artwork and asset implementation. It establishes direction and constraints; it does not replace character descriptions or level designs.

## Overall aesthetic

Cape May Brothers uses modern, highly detailed, comic-book-inspired 16-bit arcade pixel art with strong inspiration from the energy and readability of *Scott Pilgrim vs. The World: The Game*. This is an influence, not a mandate to reproduce its characters, sprites, backgrounds, lettering, or other copyrighted artwork.

The target presentation is colorful and polished rather than deliberately primitive or generic:

- Bold, consistent outlines and readable silhouettes
- Strong contrast, saturated colors, and carefully placed highlights and shadows
- Expressive, exaggerated poses and animation
- Detailed environments that support visual storytelling and humor
- Clean, intentional pixel clusters rather than noisy or randomized texture
- Cohesion across characters, props, HUD elements, and levels

## Character direction

The five brothers must read as distinct people immediately. Individual height, build, hairstyle, facial features, clothing, color, and animation behavior are all defining characteristics. No final character should be a recolor or proportional duplicate of another.

Character artwork must preserve the established descriptions in the project brief:

- Ari: tallest/tied with Ben, brown middle-parted hair, round glasses, red surfer-style long-sleeved shirt and jeans
- Ben: tallest/tied with Ari, brown bowl cut, glasses, blue surfer-style clothing and jeans
- Adam: next-tallest, green hair on top and blond sides, Oakley sunglasses, Hawaiian shirt and cargo shorts
- Natan: shorter than Adam, slightly chubby, brown bowl cut, neon green tracksuit, Philadelphia Flyers hat
- Raphael: shortest, short brown wavy hair, striped child T-shirt and shorts, distinctive brown orthopedic shoes

Final designs require owner approval before final character sprite sheets are created. Milestone 2 placeholder art may establish relative proportions and silhouettes, but must remain visibly temporary and must not be treated as approved final designs.

## Animation and combat readability

Animations should communicate body language and fighting style at gameplay scale:

- Ari: precise, controlled, balanced motion
- Ben: aggressive, loose, high-energy motion
- Adam: fast, nimble, versatile motion
- Natan: heavy, grounded, powerful motion
- Raphael: quick, compact, kick-focused motion

Use strong anticipation and contact poses. Keep hands, feet, facial features, and identifying clothing readable through idle, walk, jump, attack, hit, and defeat animations.

## Environment direction

Environments should feel like a stylized, nostalgic late-1990s Cape May rather than a generic seaside resort. Include location-specific architecture, signage, landscaping, props, and playful storytelling details.

The major areas should share a consistent rendering language while maintaining distinct identities:

- Blue Amber Hotel: warm motel architecture, exterior walkways, period details, family humor
- Cape May streets: Victorian homes, parked cars, shade, street furniture, recognizable local atmosphere
- Boardwalk: bright shore colors, storefronts and beach entrances, motion and vacation activity
- Arcade: dense machines, signage, warm artificial light, prize counter, energetic clutter

## Material, lighting, and color

- Use saturated, location-specific palettes with neutral darks to support contrast
- Keep light sources consistent within a scene
- Reserve the brightest accents for focal points and interactable elements
- Avoid excessive screen-wide glow, rainbow gradients, or pure black outlines
- Prefer controlled hand-placed highlights and shadows over filter-heavy effects

## Pixel scale and presentation

- Artwork should use intentional low-resolution pixel grids and consistent final gameplay scale
- Avoid blurry or mismatched scaling
- Keep outlines and highlights aligned to the chosen pixel unit
- Preserve perspective and character-to-environment scale across assets
- Render at 1280×720 or the project’s established logical scale; exact in-game sprite resolutions should be recorded before final asset production

## Temporary and final artwork

Temporary graphics are acceptable for prototyping. They must be clearly identifiable by roughness or their role in the code and must not become final merely through repeated use.

The owner-provided [Pixel Art Fighting Game Sprite Sheet-1.png](asset_references/Pixel%20Art%20Fighting%20Game%20Sprite%20Sheet-1.png) and [Retro Beat-’Em-Up Game Asset Sheet-2.png](asset_references/Retro%20Beat-%E2%80%99Em-Up%20Game%20Asset%20Sheet-2.png) are current character and environment design references. They establish intended personalities, proportions, clothing, and presentation for this project. They are not production-ready transparent sprite sheets or permission to trace/copy unrelated copyrighted material. Final individual sprite sheets and environment atlases must still be separated, normalized, and approved before final asset production.

Source-derived interim outputs are kept in [public/assets/interim/](/Users/akahane/myProjects/blue-amber-boys/public/assets/interim). They consist of five four-pose brother sheets and four cropped level-panel prototypes. These outputs are for layout and integration prototyping only; they are not complete production animation sheets or seamless level backgrounds.

The interim Phaser atlases include mirrored left-facing copies of the four supplied poses for left walk/attack/jump use. Mirroring is an interim implementation aid, not a substitute for authored left-facing or movement animation frames.

Final artwork constraints:

- Original to Cape May Brothers
- No reproduction or tracing of copyrighted game artwork
- No unrelated stock or generic asset substitutions
- Transparent backgrounds for final character sprites
- Consistent proportions across portraits, selection art, gameplay sprites, and promotional art
- Sprite sheets and animation frames should share a single approved character design

## Required approval gates

Before final character sprites or environment asset sheets are produced:

1. Establish a small approved palette and representative character/environment samples
2. Confirm proportions and recognizable features against the written descriptions
3. Review silhouettes and poses at gameplay scale
4. Obtain owner approval for the visual direction

No one should independently invent final appearances that contradict the established descriptions.
