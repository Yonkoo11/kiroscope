import type { FC } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { GlowText } from "../components/GlowText";
import { ASSETS, COLORS, COPY, SCENE_DURATIONS } from "../constants";
import { INTER, MONO } from "../fonts";

export const HookScene: FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = interpolate(frame, [SCENE_DURATIONS.hook - 24, SCENE_DURATIONS.hook], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoProgress = spring({ frame: frame - 18, fps, config: { damping: 18, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, opacity: exit }}>
      <AnimatedBackground />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: "70px 90px", gap: 80, zIndex: 10 }}>
        <div style={{ flex: 1.15 }}>
          <div style={{ fontFamily: MONO, color: COLORS.accent, fontSize: 16, letterSpacing: 4, marginBottom: 22 }}>
            {COPY.eyebrow}
          </div>
          <GlowText text={COPY.hook.title} fontSize={74} color={COLORS.white} delay={8} style={{ lineHeight: 1.02 }} />
          <GlowText
            text={COPY.hook.danger}
            fontSize={74}
            color={COLORS.red}
            delay={22}
            style={{ lineHeight: 1.02, marginTop: 8 }}
          />
          <div style={{ display: "flex", gap: 12, marginTop: 50 }}>
            {COPY.hook.path.map((item, index) => {
              const progress = spring({
                frame: frame - (90 + index * 18),
                fps,
                config: { damping: 18, stiffness: 140 },
              });
              return (
                <div
                  key={item}
                  style={{
                    opacity: interpolate(progress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    transform: `translateY(${interpolate(progress, [0, 1], [16, 0])}px)`,
                    background: COLORS.bgCard,
                    border: `1px solid ${COLORS.borderSoft}`,
                    borderRadius: 12,
                    padding: "14px 18px",
                    fontFamily: MONO,
                    fontSize: 15,
                    color: COLORS.offWhite,
                  }}
                >
                  {item}
                  <span style={{ color: index === 0 ? COLORS.green : COLORS.red, marginLeft: 12 }}>
                    · {COPY.hook.result[index]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div
          style={{
            flex: 0.85,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${interpolate(logoProgress, [0, 1], [0.93, 1])})`,
            opacity: interpolate(logoProgress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <div
            style={{
              width: 300,
              height: 300,
              borderRadius: 70,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: COLORS.glass,
              border: `1px solid ${COLORS.border}`,
              boxShadow: `0 0 100px ${COLORS.accentGlow}`,
            }}
          >
            <Img src={staticFile(ASSETS.logo)} style={{ width: 190, height: 190 }} />
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 64, color: COLORS.white, marginTop: 28 }}>
            {COPY.product}
          </div>
          <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: COLORS.green, marginTop: 14 }}>
            {COPY.hook.seal}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
