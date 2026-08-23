import type { FC } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { ASSETS, COLORS, COPY, SCENE_DURATIONS } from "../constants";
import { INTER, MONO } from "../fonts";

export const CloseScene: FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 125 } });
  const exit = interpolate(frame, [SCENE_DURATIONS.close - 60, SCENE_DURATIONS.close], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep, opacity: exit }}>
      <AnimatedBackground style={{ backgroundColor: COLORS.bgDeep }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 10 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            opacity: interpolate(logo, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(logo, [0, 1], [0.93, 1])})`,
          }}
        >
          <Img src={staticFile(ASSETS.logo)} style={{ width: 112, height: 112 }} />
          <div style={{ fontFamily: INTER, fontSize: 76, fontWeight: 900, color: COLORS.white }}>{COPY.product}</div>
        </div>
        <div style={{ fontFamily: INTER, fontSize: 34, fontWeight: 650, color: COLORS.accent, marginTop: 24 }}>
          {COPY.tagline}
        </div>
        <div style={{ display: "flex", gap: 26, marginTop: 56 }}>
          {COPY.close.stats.map((stat, index) => {
            const progress = spring({ frame: frame - (85 + index * 20), fps, config: { damping: 17, stiffness: 130 } });
            return (
              <div
                key={stat.label}
                style={{
                  minWidth: 250,
                  textAlign: "center",
                  padding: "20px 26px",
                  borderRadius: 15,
                  background: COLORS.bgCard,
                  border: `1px solid ${COLORS.border}`,
                  opacity: interpolate(progress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                  transform: `translateY(${interpolate(progress, [0, 1], [18, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 38,
                    fontWeight: 800,
                    color: index === 2 ? COLORS.green : COLORS.accent,
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 1.5, color: COLORS.muted, marginTop: 8 }}>
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: COLORS.offWhite, marginTop: 40 }}>
          {COPY.close.proof}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 3, color: COLORS.muted, marginTop: 24 }}>
          {COPY.close.hackathon}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
