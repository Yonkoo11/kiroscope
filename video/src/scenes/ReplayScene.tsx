import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { SceneChrome } from "../components/SceneChrome";
import { COLORS, COPY, SCENE_DURATIONS } from "../constants";
import { INTER, MONO } from "../fonts";

const toneColor = {
  prompt: COLORS.cyan,
  muted: COLORS.muted,
  red: COLORS.red,
  green: COLORS.green,
  accent: COLORS.accent,
} as const;

export const ReplayScene: FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const terminalProgress = spring({ frame: frame - 25, fps, config: { damping: 18, stiffness: 120 } });
  const exit = interpolate(frame, [SCENE_DURATIONS.replay - 24, SCENE_DURATIONS.replay], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, opacity: exit }}>
      <AnimatedBackground />
      <SceneChrome eyebrow={COPY.replay.eyebrow}>
        <AbsoluteFill style={{ padding: "140px 76px 110px", zIndex: 10 }}>
          <div style={{ fontFamily: INTER, fontSize: 52, fontWeight: 850, color: COLORS.white, marginBottom: 28 }}>
            {COPY.replay.title}
          </div>
          <div style={{ display: "flex", gap: 36, flex: 1 }}>
            <div
              style={{
                width: 1040,
                borderRadius: 18,
                overflow: "hidden",
                border: `1px solid ${COLORS.border}`,
                background: COLORS.bgDeep,
                boxShadow: `0 30px 80px ${COLORS.shadow}`,
                opacity: interpolate(terminalProgress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                transform: `scale(${interpolate(terminalProgress, [0, 1], [0.96, 1])})`,
              }}
            >
              <div
                style={{
                  height: 52,
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "0 18px",
                  borderBottom: `1px solid ${COLORS.borderSoft}`,
                }}
              >
                {[COLORS.red, COLORS.accent, COLORS.green].map((color) => (
                  <div key={color} style={{ width: 11, height: 11, borderRadius: "50%", background: color }} />
                ))}
                <div style={{ fontFamily: MONO, fontSize: 13, color: COLORS.muted, marginLeft: 15 }}>
                  {COPY.replay.terminalTitle}
                </div>
              </div>
              <div style={{ padding: "30px 34px" }}>
                {COPY.replay.terminal.map((line, index) => {
                  const progress = spring({
                    frame: frame - (70 + index * 42),
                    fps,
                    config: { damping: 20, stiffness: 145 },
                  });
                  return (
                    <div
                      key={line.text}
                      style={{
                        fontFamily: MONO,
                        fontSize: 22,
                        lineHeight: 1.75,
                        color: toneColor[line.tone],
                        opacity: interpolate(progress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                        transform: `translateX(${interpolate(progress, [0, 1], [-14, 0])}px)`,
                      }}
                    >
                      {line.text}
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
              {COPY.replay.flow.map((item, index) => {
                const progress = spring({
                  frame: frame - (300 + index * 52),
                  fps,
                  config: { damping: 18, stiffness: 135 },
                });
                const last = index === COPY.replay.flow.length - 1;
                return (
                  <div
                    key={item}
                    style={{
                      position: "relative",
                      background: last ? COLORS.greenGlow : COLORS.bgCard,
                      border: `1px solid ${last ? COLORS.green : COLORS.border}`,
                      borderRadius: 14,
                      padding: "18px 22px",
                      fontFamily: MONO,
                      fontSize: 16,
                      fontWeight: 700,
                      letterSpacing: 1.5,
                      color: last ? COLORS.green : COLORS.offWhite,
                      opacity: interpolate(progress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                      transform: `translateX(${interpolate(progress, [0, 1], [22, 0])}px)`,
                    }}
                  >
                    {item}
                    {!last && (
                      <div
                        style={{
                          position: "absolute",
                          left: "50%",
                          bottom: -19,
                          width: 2,
                          height: 18,
                          background: COLORS.accent,
                        }}
                      />
                    )}
                  </div>
                );
              })}
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 12,
                  lineHeight: 1.6,
                  letterSpacing: 1.7,
                  color: COLORS.muted,
                  textAlign: "center",
                  marginTop: 6,
                }}
              >
                {COPY.replay.boundary}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </SceneChrome>
    </AbsoluteFill>
  );
};
