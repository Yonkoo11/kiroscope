import type { FC, ReactNode } from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS, COLORS, COPY } from "../constants";
import { INTER, MONO } from "../fonts";

export const SceneChrome: FC<{ eyebrow: string; children: ReactNode }> = ({ eyebrow, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const opacity = interpolate(entrance, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 58,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity,
          zIndex: 30,
        }}
      >
        <Img src={staticFile(ASSETS.logo)} style={{ width: 44, height: 44 }} />
        <div>
          <div style={{ fontFamily: INTER, fontSize: 20, fontWeight: 800, color: COLORS.white }}>{COPY.product}</div>
          <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 2, color: COLORS.muted }}>{eyebrow}</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 64,
          right: 58,
          width: 160,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${COLORS.accent})`,
          opacity,
        }}
      />
      {children}
    </>
  );
};
