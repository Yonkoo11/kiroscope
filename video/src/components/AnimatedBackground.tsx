import type { CSSProperties, FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, ORBS } from "../constants";

type Orb = { baseX: number; baseY: number; size: number; color: string; blur: number; opacity: number; speed: number };

export const AnimatedBackground: FC<{ orbs?: readonly Orb[]; style?: CSSProperties }> = ({ orbs = ORBS, style }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: COLORS.bg, ...style }}>
      {orbs.map((orb, index) => {
        const x = orb.baseX + Math.sin(frame * orb.speed + index * 1.5) * 80;
        const y = orb.baseY + Math.cos(frame * orb.speed + index * 2.1) * 60;
        return (
          <div
            key={`${orb.baseX}-${orb.baseY}`}
            style={{
              position: "absolute",
              left: x - orb.size / 2,
              top: y - orb.size / 2,
              width: orb.size,
              height: orb.size,
              borderRadius: "50%",
              backgroundColor: orb.color,
              filter: `blur(${orb.blur}px)`,
              opacity: orb.opacity,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${COLORS.borderSoft} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.borderSoft} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          opacity: 0.18,
        }}
      />
    </AbsoluteFill>
  );
};
