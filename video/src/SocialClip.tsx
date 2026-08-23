import type { FC } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { GlowText } from "./components/GlowText";
import { ASSETS, COLORS, COPY, SOCIAL_DURATION } from "./constants";
import { INTER, MONO } from "./fonts";

const verticalOrbs = [
  { baseX: 180, baseY: 260, size: 390, color: COLORS.accent, blur: 120, opacity: 0.12, speed: 0.006 },
  { baseX: 900, baseY: 1620, size: 420, color: COLORS.green, blur: 120, opacity: 0.09, speed: 0.005 },
  { baseX: 540, baseY: 930, size: 470, color: COLORS.cyan, blur: 145, opacity: 0.06, speed: 0.008 },
] as const;

export const SocialClip: FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 45, fps, config: { damping: 18, stiffness: 155 } });
  const exit = interpolate(frame, [SOCIAL_DURATION - 20, SOCIAL_DURATION], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep, opacity: exit }}>
      <AnimatedBackground orbs={verticalOrbs} style={{ backgroundColor: COLORS.bgDeep }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "100px 70px", zIndex: 10 }}>
        <GlowText
          text={COPY.social.stat}
          fontSize={138}
          color={COLORS.accent}
          delay={4}
          fontWeight={900}
          style={{ textAlign: "center" }}
        />
        <div
          style={{
            fontFamily: MONO,
            fontSize: 25,
            letterSpacing: 3,
            color: COLORS.offWhite,
            marginTop: 12,
            textAlign: "center",
          }}
        >
          {COPY.social.label}
        </div>
        <Img
          src={staticFile(ASSETS.logo)}
          style={{
            width: 150,
            height: 150,
            marginTop: 110,
            opacity: interpolate(logo, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(logo, [0, 1], [0.93, 1])})`,
            filter: `drop-shadow(0 0 35px ${COLORS.accentGlow})`,
          }}
        />
        <div style={{ fontFamily: INTER, fontSize: 62, fontWeight: 900, color: COLORS.white, marginTop: 30 }}>
          {COPY.product}
        </div>
        <GlowText
          text={COPY.social.question}
          fontSize={38}
          color={COLORS.accent}
          delay={72}
          fontWeight={650}
          style={{ textAlign: "center", lineHeight: 1.25, marginTop: 70 }}
        />
        <div style={{ fontFamily: INTER, fontSize: 27, fontWeight: 600, color: COLORS.muted, marginTop: 60 }}>
          {COPY.tagline}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
