import React from "react";
import { Composition } from "remotion";
import { MorphTeste } from "./MorphTeste";
import { Dinheiro } from "./dinheiro/Dinheiro";
import { DURATION_FRAMES, FPS } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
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
