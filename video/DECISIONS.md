# Demo production decisions

## Decision: Security/analytics archetype

**Recommendation:** Use the project’s Proof Spine design with Signal Amber as the sole accent.
**Rationale:** The product is an evidence scanner, and its actual report already establishes a distinctive visual system.
**Override:** Change `COLORS` and `ORBS` in `src/constants.ts`.
**Affected files:** `src/constants.ts`.

## Decision: Five-scene proof narrative

**Recommendation:** Hook → Report → Replay → Kiro workflow → Close.
**Rationale:** It preserves the required narrative anchors and gives judges direct product proof before implementation details.
**Override:** Reorder `SCENE_ORDER` and the matching sequences in `src/MainVideo.tsx`.
**Affected files:** `src/constants.ts`, `src/MainVideo.tsx`, `STORYBOARD.md`.

## Decision: GAP pacing with neural TTS

**Recommendation:** Generate one continuous narration with Microsoft Andrew Multilingual Neural through the installed Edge/Azure client, because Gemini speech is unavailable in this environment. Slice only at Whisper-verified silence boundaries.
**Rationale:** It preserves a consistent voice and the demo-video workflow’s Azure fallback family without using ElevenLabs.
**Override:** Replace the generated files in `public/audio/`, rerun Whisper, then update audio and subtitle frames in `src/constants.ts`.
**Affected files:** `public/audio/*`, `src/constants.ts`.

## Decision: No background music

**Recommendation:** Keep narration and UI sonics clean, with no music bed.
**Rationale:** Evidence density and speech intelligibility matter more than atmosphere in a 90–150 second technical demo.
**Override:** Add an allowlisted music asset and a ducked global audio layer in `src/MainVideo.tsx`.
**Affected files:** `src/MainVideo.tsx`, `src/constants.ts`.

## Decision: No pitch deck

**Recommendation:** Skip the deck.
**Rationale:** The hackathon submission requirements supplied by the user require a repository and demo video, not a pitch deck.
**Override:** Generate one only if the official form later requires it.
**Affected files:** none.
