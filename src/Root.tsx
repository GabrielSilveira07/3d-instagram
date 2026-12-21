import React from "react";
import { Composition } from "remotion";
import { MorphTeste } from "./MorphTeste";
import { DURATION_FRAMES, FPS } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MorphTeste"
    component={MorphTeste}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
