import React from "react";
import { Composition } from "remotion";
import { MorphTeste } from "./MorphTeste";
import { Dinheiro } from "./dinheiro/Dinheiro";
import { FullTest, FULL_DURATION } from "./full/FullTest";
import { DURATION_FRAMES, FPS } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="FullTest" component={FullTest} durationInFrames={FULL_DURATION} fps={30} width={1080} height={1920} />
  <Composition id="Dinheiro" component={Dinheiro} durationInFrames={480} fps={30} width={1080} height={1920} />
  <Composition
    id="MorphTeste"
    component={MorphTeste}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
  </>
);
