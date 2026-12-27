# Cape May Brothers — Milestones 4–5 Status

## Milestone 4 — First enemy

Status: prototype complete.

- Basic maid placeholder with idle, approach/movement, attack, hurt, and defeated states
- Maid health and health bar
- Player attack hit detection and damage
- Maid contact damage with player invulnerability cooldown
- Maid defeat animation and body disable
- Room-specific enemy activation

The maid is a temporary generated placeholder. Final maid artwork and distinct authored animation frames are still required.

## Milestone 5 — First playable level

Status: prototype complete.

- Three scrolling motel-room sections using the supplied double-room image
- Arcade camera bounds and camera follow
- Right-door room progression
- Right door is gated until maids in the current room are defeated
- Room-clear HUD feedback
- Two maid encounters assigned to each room section

This is a small motel prototype, not the complete Level 1. It does not yet include final room layouts, complete environment art, enemy variants, or full level content.

## Combat collision

Combat retains:

- Player/enemy Arcade physics bodies
- Directional attack range checks
- Horizontal and depth-distance checks
- Hurt and invulnerability states
- Enemy health and defeat state

Prototype block/platform objects have been removed.
