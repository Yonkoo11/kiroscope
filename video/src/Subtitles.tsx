import type { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, CROSSFADE, SCENE_DURATIONS, SCENE_ORDER, SUBTITLES } from "./constants";
import { INTER } from "./fonts";

type SubtitleEntry = { text: string; start: number; end: number };
const entries: Array<{ text: string; startFrame: number; endFrame: number }> = [];
let globalOffset = 0;
SCENE_ORDER.forEach((key, index) => {
  if (key in SUBTITLES) {
    for (const subtitle of SUBTITLES[key] as readonly SubtitleEntry[]) {
      entries.push({
        text: subtitle.text,
        startFrame: globalOffset + subtitle.start,
        endFrame: globalOffset + subtitle.end,
      });
    }
  }
  globalOffset += SCENE_DURATIONS[key] - (index < SCENE_ORDER.length - 1 ? CROSSFADE : 0);
});

export const Subtitles: FC = () => {
  const frame = useCurrentFrame();
  const active = entries.find((entry) => frame >= entry.startFrame && frame < entry.endFrame);
  if (!active) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", zIndex: 100, pointerEvents: "none" }}>
      <div
        style={{
          background: COLORS.subtitle,
          border: `1px solid ${COLORS.borderSoft}`,
          borderRadius: 12,
          padding: "13px 28px",
          marginBottom: 38,
          maxWidth: 1580,
          boxShadow: `0 14px 40px ${COLORS.shadow}`,
        }}
      >
        <div
          style={{
            fontFamily: INTER,
            fontSize: 34,
            fontWeight: 600,
            color: COLORS.white,
            textAlign: "center",
            lineHeight: 1.35,
          }}
        >
          {active.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
