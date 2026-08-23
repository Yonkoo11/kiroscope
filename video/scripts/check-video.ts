import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  ASSETS,
  AUDIO_DURATIONS,
  AUDIO_FILES,
  CROSSFADE,
  FPS,
  SCENE_DURATIONS,
  SCENE_ORDER,
  SUBTITLES,
  TOTAL_FRAMES,
} from "../src/constants.ts";

assert.deepEqual(SCENE_ORDER, ["hook", "report", "replay", "workflow", "close"]);
assert.equal(TOTAL_FRAMES, 3705);
assert.ok(TOTAL_FRAMES / FPS >= 90 && TOTAL_FRAMES / FPS <= 150);
assert.equal(
  TOTAL_FRAMES,
  Object.values(SCENE_DURATIONS).reduce((sum, duration) => sum + duration, 0) - CROSSFADE * (SCENE_ORDER.length - 1),
);

const sceneContracts = [
  { key: "hook", audio: AUDIO_FILES.hook, duration: AUDIO_DURATIONS.hook, subtitles: SUBTITLES.hook },
  { key: "report", audio: AUDIO_FILES.report, duration: AUDIO_DURATIONS.report, subtitles: SUBTITLES.report },
  { key: "replay", audio: AUDIO_FILES.replay, duration: AUDIO_DURATIONS.replay, subtitles: SUBTITLES.replay },
  { key: "workflow", audio: AUDIO_FILES.workflow, duration: AUDIO_DURATIONS.workflow, subtitles: SUBTITLES.workflow },
  { key: "close", audio: AUDIO_FILES.close, duration: AUDIO_DURATIONS.close, subtitles: SUBTITLES.close },
] as const;

for (const { audio, duration, key, subtitles } of sceneContracts) {
  await access(resolve("public", audio));
  let previousEnd = 0;
  for (const entry of subtitles) {
    assert.ok(entry.start >= previousEnd, `${key} subtitles overlap or regress`);
    assert.ok(entry.end > entry.start, `${key} subtitle has an empty range`);
    assert.ok(entry.end <= duration, `${key} subtitle exceeds narration`);
    previousEnd = entry.end;
  }
}

for (const asset of Object.values(ASSETS)) await access(resolve("public", asset));

const sceneFiles = ["HookScene.tsx", "ReportScene.tsx", "ReplayScene.tsx", "WorkflowScene.tsx", "CloseScene.tsx"];
for (const file of sceneFiles) {
  const source = await readFile(resolve("src/scenes", file), "utf8");
  assert.equal([...source.matchAll(/export const \w+Scene/gu)].length, 1, `${file} must export one scene`);
  assert.doesNotMatch(source, /#[a-fA-F0-9]{3,8}\b/gu, `${file} hardcodes a color outside constants.ts`);
}

console.log(`Validated ${SCENE_ORDER.length} scenes, ${TOTAL_FRAMES} frames, and ${TOTAL_FRAMES / FPS}s runtime.`);
