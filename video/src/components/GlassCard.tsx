import type { CSSProperties, FC, ReactNode } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

export const GlassCard: FC<{ children: ReactNode; delay?: number; style?: CSSProperties; borderColor?: string }> = ({
  children,
  delay = 0,
  style,
  borderColor = COLORS.border,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 80 } });
  const opacity = interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const y = interpolate(progress, [0, 1], [16, 0]);
  return (
    <div
      style={{
        background: COLORS.bgCardSoft,
        border: `1px solid ${borderColor}`,
        borderRadius: 18,
        padding: "24px 28px",
        boxShadow: `0 24px 70px ${COLORS.shadow}`,
        opacity,
        transform: `translateY(${y}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
