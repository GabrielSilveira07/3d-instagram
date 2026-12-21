import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FPS } from "../dinheiro/anim";
import { Dinheiro } from "../dinheiro/Dinheiro";
import { DARK, Drift, LIGHT, useFonts } from "./common";
import { S1Hook } from "./S1Hook";
import { S2Prompt } from "./S2Prompt";
import { S3Words } from "./S3Words";
import { S4Slider } from "./S4Slider";
import { S6Key } from "./S6Key";
import { S7Vinyl } from "./S7Vinyl";
import { S7bCuts } from "./S7bCuts";
import { S8Final } from "./S8Final";
import { CameraMotionBlur } from "@remotion/motion-blur";

// Cada cena termina no estado em que a seguinte começa (mesmo fundo, mesmo objeto): zero cortes secos.
// Durações em batidas da música (112,3 BPM): toda virada de cena cai numa batida.
export const BEAT = 0.53252;
export const SCENES: [React.FC, number][] = [
  [S1Hook, 11], // preto → celular → lente → Mac → mergulho na tela → preto
  [S2Prompt, 12], // ponto → prompt → cartão de vidro → "direção criativa"
  [S3Words, 13], // palavras → ponto vira relógio → carrossel "Profissional" → ponto vira fundo branco
  [S4Slider, 8], // branco → slider muda a legenda → ponto preto vira fundo
  [Dinheiro, 30], // preto → moeda → pilha → alto-falante → onda → "Resultado" (claro)
  [S6Key, 8], // claro → tecla "Skill" cai → mergulho → preto
  [S7Vinyl, 8], // preto → vinil → mergulho no rótulo → branco
  [S7bCuts, 8], // branco → 10 cortes em meia batida com o círculo fixo → "tudo em movimento." → branco
  [S8Final, 12], // branco → tecla de vidro → comentário → notificação → preto (= 1º quadro: loop)
];

// início de cada cena em quadros (arredondado a partir das batidas acumuladas, sem deriva)
export const STARTS: number[] = [];
{
  let acc = 0;
  for (const [, b] of SCENES) {
    STARTS.push(Math.round(acc * BEAT * FPS));
    acc += b;
  }
  STARTS.push(Math.round(acc * BEAT * FPS));
}

// Cenas só com DOM/SVG: desfoque de movimento real (subamostras do quadro). As cenas 3D recebem o
// desfoque vetorial em post/mblur.py, porque subamostrar WebGL multiplicaria o tempo de render.
// O fundo em degradê fica FORA das subamostras, senão a soma em 8 bits cria anéis.
export const TRUE_BLUR = new Map<React.FC, string>([[S3Words, DARK], [S4Slider, LIGHT], [S7bCuts, "#0a0a0b"]]);
const Shot: React.FC<{ C: React.FC }> = ({ C }) =>
  TRUE_BLUR.has(C) ? (
    <AbsoluteFill style={{ background: TRUE_BLUR.get(C) }}>
      <CameraMotionBlur samples={16} shutterAngle={320}>
        <Drifting C={C} />
      </CameraMotionBlur>
    </AbsoluteFill>
  ) : (
    <Drifting C={C} />
  );

const Drifting: React.FC<{ C: React.FC }> = ({ C }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <Drift t={t}>
      <C />
    </Drift>
  );
};

export const FULL_DURATION = STARTS[STARTS.length - 1];

export const FullTest: React.FC = () => {
  const ready = useFonts();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      {SCENES.map(([C], i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={STARTS[i + 1] - STARTS[i]}>
          <Shot C={C} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
