# Tempo Rise

A browser-based progressive metronome and structured music-practice app for piano, guitar, voice, breathing and musician preparation.

## Status

Working static app and early testing build. Accounts, cloud sync, subscriptions and payment access control are **not implemented**. Routines, levels and history save in each browser/device. Physical-device audio, accessibility and independent content reviews remain outstanding.

## Files

- `dist/`: complete deployable website, including exercise JSON.
- `tests/`: automated checks using Node built-in modules.
- `scripts/`: test runner and optional local development server.
- `references/`: limited hymn metadata/provenance, not sheet music.
- `FEATURES.md`: detailed feature inventory.
- `CONTENT_RIGHTS.md`: included material and rights limitations.
- `HOSTING.md`: deployment and beta instructions.
- `LICENSE.md`: current license status and release choices.

No dependencies or build step are needed to host `dist/`. Tests/server require Node.js 24 or later.

## Local use

Run `npm run serve` from the project folder, then open `http://127.0.0.1:8080`. Run `npm test` for checks. The server serves only `dist/` on this computer; it is not a production server.

Do not double-click index.html: JSON fetching needs a web origin. Microphones require HTTPS or a trusted localhost context.

## GitHub upload

1. This project is available for early user testing. No open-source license has been assigned. Accounts, cloud sync, and subscriptions are not yet implemented.
2. Extract the GitHub ZIP and upload the contents of its `tempo-rise/` folder, preserving folders.
3. The browser uploader may require batches: upload `dist/`, then `tests/`, then the remaining files and folders. Do not upload the ZIP itself as the source.
4. Alternatively, use Git:

```sh
git init -b main
git add .
git commit -m "Initial Tempo Rise app"
git remote add origin YOUR_REPOSITORY_GIT_URL
git push -u origin main
```

The package excludes .git, credentials, personal recordings, browser saves and the original Sites identity.

## Hosting and rights

Upload the **contents** of `dist/` to an empty website document root. See HOSTING.md.

Hymn titles/numbers are references. Practice harmonies are general exercises, not published hymn arrangements. External links do not grant reproduction permission. See CONTENT_RIGHTS.md.

This repository has **not been assigned an open-source license**. GitHub upload alone does not make it open source. Choose a license for your original code only after reviewing rights and obligations.
