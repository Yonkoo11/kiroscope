# KiroScope demo video

This directory contains the reproducible Remotion source for the KiroScope hackathon demo and its vertical social cut.

## Outputs

- `out/demo.mp4`: 1920×1080, 30 fps, 123.562 seconds, narrated;
- `out/hook-social.mp4`: 1080×1920, 30 fps, 10 seconds, silent.

Rendered outputs are local and gitignored. The five scene narration clips are committed so the composition remains reproducible.
`RENDER-MANIFEST.json` records the verified metadata, decode results, loudness, and SHA-256 hashes for the local outputs.

## Build

```bash
cd video
npm ci
npm run check
npm run render:all
```

Use `npm run studio` for frame-by-frame subtitle and transition review.

## Evidence policy

Visible metrics and terminal lines come from the project’s fixture gates and actual CLI output. The report scene uses the real generated screenshot. The Kiro workflow scene says exactly what the authenticated review proved and explicitly avoids a Web or Mobile execution claim.

The production decisions, narration, storyboard, and asset provenance are recorded in `DECISIONS.md`, `SCRIPT.md`, `STORYBOARD.md`, and `ASSETS.md`.
