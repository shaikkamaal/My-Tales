# Contributing to My Tales

Thank you for contributing to **My Tales** (*Every thought deserves a place*).

## Development Principles

1. **Iterative Evolution:** Extend the existing architecture cleanly; avoid rebuilding existing features or breaking approved functionality.
2. **Protect Local User Data:** Never introduce destructive `IndexedDB` migrations. New stores or fields in `src/storage/db.ts` must preserve existing `entries`, `screenplays`, `worlds`, `characters`, and `connections` records.
3. **Writing First:** Keep decorative themes (`ThemeAtmosphere`) `pointer-events: none` and low-opacity around edges so editor usability and text readability are never compromised.
4. **Separate Studios:** Keep the general-purpose rich-text **Writing Studio** (`/studio`) and the structured **Screenplay Studio** (`/screenplay`) cleanly separated.

## Local Workflow

```bash
npm install
npm run dev        # Local server at http://localhost:5173
npm run typecheck  # Must pass with 0 errors
npm run build      # Must succeed cleanly
```

## Pull Request Checklist

- [ ] Feature branch branched from `main` (e.g., `feat/...` or `fix/...`).
- [ ] `npm run typecheck` and `npm run build` pass locally.
- [ ] Both desktop and mobile (`390px`) layouts checked with zero horizontal overflow.
- [ ] Existing user data and previous version features remain intact.
- [ ] `CHANGELOG.md` updated if releasing a new milestone.
