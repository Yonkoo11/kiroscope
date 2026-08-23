import type { FC } from "react";
import { Audio, AbsoluteFill, interpolate, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { AUDIO_DURATIONS, AUDIO_FILES, COLORS, CROSSFADE, FPS, SCENE_DURATIONS } from "./constants";
import { Subtitles } from "./Subtitles";
import { CloseScene } from "./scenes/CloseScene";
import { HookScene } from "./scenes/HookScene";
import { ReplayScene } from "./scenes/ReplayScene";
import { ReportScene } from "./scenes/ReportScene";
import { WorkflowScene } from "./scenes/WorkflowScene";

const SceneAudio: FC<{ file: string; duration: number }> = ({ file, duration }) => (
  <Audio
    src={staticFile(file)}
    volume={(frame) =>
      Math.min(
        interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        interpolate(frame, [duration - FPS, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      )
    }
  />
);

const scenes = [
  { key: "hook", Component: HookScene },
  { key: "report", Component: ReportScene },
  { key: "replay", Component: ReplayScene },
  { key: "workflow", Component: WorkflowScene },
  { key: "close", Component: CloseScene },
] as const;

export const MainVideo: FC = () => {
  const timing = linearTiming({ durationInFrames: CROSSFADE });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep }}>
      <TransitionSeries>
        {scenes.flatMap(({ key, Component }, index) => {
          const elements = [
            <TransitionSeries.Sequence key={key} durationInFrames={SCENE_DURATIONS[key]}>
              <Component />
              <SceneAudio file={AUDIO_FILES[key]} duration={AUDIO_DURATIONS[key]} />
            </TransitionSeries.Sequence>,
          ];
          if (index < scenes.length - 1)
            elements.push(
              <TransitionSeries.Transition key={`transition-${key}`} presentation={fade()} timing={timing} />,
            );
          return elements;
        })}
      </TransitionSeries>
      <Subtitles />
    </AbsoluteFill>
  );
};
