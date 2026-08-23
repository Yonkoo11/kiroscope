import type { FC } from "react";
import { Composition, registerRoot } from "remotion";
import { FPS, H, SOCIAL_DURATION, SOCIAL_H, SOCIAL_W, TOTAL_FRAMES, W } from "./constants";
import { MainVideo } from "./MainVideo";
import { SocialClip } from "./SocialClip";

const RemotionRoot: FC = () => (
  <>
    <Composition id="Main" component={MainVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    <Composition
      id="Social"
      component={SocialClip}
      durationInFrames={SOCIAL_DURATION}
      fps={FPS}
      width={SOCIAL_W}
      height={SOCIAL_H}
    />
  </>
);

registerRoot(RemotionRoot);
