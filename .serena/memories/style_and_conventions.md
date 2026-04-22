# Style & Conventions

## TypeScript
- Strict mode via tsconfig
- Interfaces prefixed with `I` (e.g., `ITowerConfig`, `IEnemy`)
- Enums use PascalCase (e.g., `TileType`)
- Constants use UPPER_SNAKE_CASE
- Files use PascalCase for classes, camelCase for utils

## Code Organization
```
src/game/
├── constants/   # Static data (tower configs, enemy configs, maps, game constants)
├── entities/    # Phaser GameObjects (Enemy, Tower, Projectile)
├── systems/     # Game logic managers (WaveSystem, CombatSystem, EconomySystem)
├── types/       # TypeScript interfaces
├── utils/       # Pure functions (math, path)
├── scenes/      # Phaser scenes
├── EventBus.ts  # Angular ↔ Phaser communication
└── main.ts      # Phaser game config
```

## Scene Pattern
Every scene must emit `EventBus.emit('current-scene-ready', this)` at the end of `create()`.

## Angular
- Standalone components
- Minimal Angular usage — just a shell for the Phaser canvas
- PhaserGame component manages game lifecycle

## UI Language
All in-game text is in French.
