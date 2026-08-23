import type { CSSProperties, FC } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../fonts";

export const GlowText: FC<{
  text: string;
  fontSize: number;
  color: string;
  delay?: number;
  fontWeight?: number;
  style?: CSSProperties;
}> = ({ text, fontSize, color, delay = 0, fontWeight = 800, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 80 } });
  const opacity = interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const y = interpolate(progress, [0, 1], [20, 0]);
  return (
    <div
      style={{
        fontFamily: INTER,
        fontSize,
        fontWeight,
        color,
        opacity,
        transform: `translateY(${y}px)`,
        textShadow: `0 0 30px ${color}44`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};
