import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { SceneChrome } from "../components/SceneChrome";
import { COLORS, COPY, SCENE_DURATIONS } from "../constants";
import { INTER, MONO } from "../fonts";

export const WorkflowScene: FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seal = spring({ frame: frame - 610, fps, config: { damping: 18, stiffness: 130 } });
  const exit = interpolate(frame, [SCENE_DURATIONS.workflow - 24, SCENE_DURATIONS.workflow], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, opacity: exit }}>
      <AnimatedBackground />
      <SceneChrome eyebrow={COPY.workflow.eyebrow}>
        <AbsoluteFill style={{ padding: "150px 80px 100px", zIndex: 10, alignItems: "center" }}>
          <div style={{ fontFamily: INTER, fontSize: 56, fontWeight: 850, color: COLORS.white, marginBottom: 60 }}>
            {COPY.workflow.title}
          </div>
          <div style={{ display: "flex", alignItems: "stretch", width: "100%", gap: 14 }}>
            {COPY.workflow.nodes.map((node, index) => {
              const progress = spring({
                frame: frame - (90 + index * 70),
                fps,
                config: { damping: 16, stiffness: 130 },
              });
              return (
                <div
                  key={node.label}
                  style={{
                    flex: 1,
                    position: "relative",
                    background: COLORS.bgCard,
                    border: `1px solid ${index === 0 ? COLORS.accent : COLORS.borderSoft}`,
                    borderRadius: 17,
                    padding: "30px 22px",
                    minHeight: 190,
                    opacity: interpolate(progress, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    transform: `translateY(${interpolate(progress, [0, 1], [25, 0])}px) scale(${interpolate(progress, [0, 1], [0.95, 1])})`,
                  }}
                >
                  <div
                    style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: COLORS.accent, marginBottom: 20 }}
                  >
                    0{index + 1}
                  </div>
                  <div style={{ fontFamily: INTER, fontSize: 24, fontWeight: 800, color: COLORS.white }}>
                    {node.label}
                  </div>
                  <div
                    style={{ fontFamily: INTER, fontSize: 16, lineHeight: 1.45, color: COLORS.muted, marginTop: 12 }}
                  >
                    {node.detail}
                  </div>
                  {index < COPY.workflow.nodes.length - 1 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        right: -20,
                        width: 25,
                        height: 2,
                        background: COLORS.accent,
                        zIndex: 5,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              marginTop: 56,
              opacity: interpolate(seal, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(seal, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                border: `1px solid ${COLORS.cyan}`,
                background: COLORS.cyanGlow,
                borderRadius: 12,
                padding: "16px 24px",
                fontFamily: MONO,
                fontSize: 14,
                color: COLORS.cyan,
              }}
            >
              {COPY.workflow.seal}
            </div>
            <div
              style={{
                border: `1px solid ${COLORS.green}`,
                background: COLORS.greenGlow,
                borderRadius: 12,
                padding: "16px 24px",
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 800,
                color: COLORS.green,
              }}
            >
              {COPY.workflow.gate}
            </div>
          </div>
          <div style={{ fontFamily: INTER, fontSize: 15, color: COLORS.muted, marginTop: 18 }}>
            {COPY.workflow.qualifier}
          </div>
        </AbsoluteFill>
      </SceneChrome>
    </AbsoluteFill>
  );
};
