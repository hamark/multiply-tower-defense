# Commands

## Development
```bash
npm run dev          # Start dev server (localhost:8080)
npm run dev-nolog    # Dev server without analytics logging
```

## Build
```bash
npm run build        # Production build to dist/template-angular
npx ng build         # Same, without logging wrapper
```

## Testing
```bash
ng test              # Run all Karma tests
ng test --include=**/app.component.spec.ts  # Run single test file
```

## Linting / Formatting
No linter or formatter is configured. No pre-commit hooks.

## System Utils (Darwin/macOS)
Standard unix tools: `git`, `ls`, `cd`, `grep`, `find`, `curl`, `gh` (GitHub CLI).
