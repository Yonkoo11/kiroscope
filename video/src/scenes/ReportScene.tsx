import type { FC } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { GlassCard } from "../components/GlassCard";
import { SceneChrome } from "../components/SceneChrome";
import { ASSETS, COLORS, COPY, SCENE_DURATIONS } from "../constants";
import { INTER, MONO } from "../fonts";

export const ReportScene: FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imageProgress = spring({ frame: frame - 35, fps, config: { damping: 18, stiffness: 125 } });
  const exit = interpolate(frame, [SCENE_DURATIONS.report - 24, SCENE_DURATIONS.report], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, opacity: exit }}>
      <AnimatedBackground />
      <SceneChrome eyebrow={COPY.report.eyebrow}>
        <AbsoluteFill style={{ padding: "128px 64px 105px", flexDirection: "row", gap: 34, zIndex: 10 }}>
          <div
            style={{
              width: 1260,
              borderRadius: 18,
              overflow: "hidden",
              border: `1px solid ${COLORS.border}`,
              background: COLORS.bgDeep,
              boxShadow: `0 28px 90px ${COLORS.shadow}`,
              transform: `translateY(${interpolate(imageProgress, [0, 1], [22, 0])}px) scale(${interpolate(imageProgress, [0, 1], [1.02, 1])})`,
              opacity: interpolate(imageProgress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <div
              style={{
                height: 48,
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                gap: 9,
                borderBottom: `1px solid ${COLORS.borderSoft}`,
              }}
            >
              {[COLORS.red, COLORS.accent, COLORS.green].map((color) => (
                <div key={color} style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: color }} />
              ))}
              <div style={{ marginLeft: 20, fontFamily: MONO, fontSize: 13, color: COLORS.muted }}>
                {COPY.report.browser}
              </div>
            </div>
            <Img
              src={staticFile(ASSETS.report)}
              style={{ width: "100%", height: 820, objectFit: "cover", objectPosition: "top" }}
            />
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                fontFamily: INTER,
                fontSize: 44,
                fontWeight: 850,
                lineHeight: 1.05,
                color: COLORS.white,
                margin: "4px 0 8px",
              }}
            >
              {COPY.report.title}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {COPY.report.verdicts.map((verdict, index) => (
                <GlassCard
                  key={verdict.label}
                  delay={75 + index * 15}
                  borderColor={`${verdict.color}66`}
                  style={{ padding: "18px 12px", textAlign: "center" }}
                >
                  <div style={{ fontFamily: MONO, fontSize: 29, fontWeight: 800, color: verdict.color }}>
                    {verdict.count}
                  </div>
                  <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: COLORS.muted, marginTop: 6 }}>
                    {verdict.label}
                  </div>
                </GlassCard>
              ))}
            </div>
            <GlassCard delay={135} style={{ flex: 1, padding: "22px 24px" }}>
              <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 2, color: COLORS.accent, marginBottom: 18 }}>
                EVIDENCE ANATOMY
              </div>
              {COPY.report.anatomy.map((item, index) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 13,
                    padding: "12px 0",
                    borderBottom: index < COPY.report.anatomy.length - 1 ? `1px solid ${COLORS.borderSoft}` : undefined,
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: MONO,
                      fontSize: 11,
                      color: COLORS.bgDeep,
                      background: index === COPY.report.anatomy.length - 1 ? COLORS.green : COLORS.accent,
                    }}
                  >
                    {index + 1}
                  </div>
                  <div style={{ fontFamily: INTER, fontSize: 19, fontWeight: 650, color: COLORS.offWhite }}>{item}</div>
                </div>
              ))}
            </GlassCard>
          </div>
        </AbsoluteFill>
      </SceneChrome>
    </AbsoluteFill>
  );
};
