import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FPS } from "../dinheiro/anim";
import { Dinheiro } from "../dinheiro/Dinheiro";
import { Drift, useFonts } from "./common";
import { S1Hook } from "./S1Hook";
import { S2Prompt } from "./S2Prompt";
import { S3Words } from "./S3Words";
import { S4Slider } from "./S4Slider";
import { S6Key } from "./S6Key";
import { S7Vinyl } from "./S7Vinyl";
import { S8Final } from "./S8Final";

// Cada cena termina no estado em que a seguinte começa (mesmo fundo, mesmo objeto): zero cortes secos.
export const SCENES: [React.FC, number][] = [
  [S1Hook, 6], // escuro → mergulho na tela do Mac → preto
  [S2Prompt, 8], // preto → prompt → cartão de vidro → "direção criativa"
  [S3Words, 8], // preto → palavras → carrossel → ponto vira fundo branco
  [S4Slider, 6], // branco → slider muda a legenda → ponto preto vira fundo
  [Dinheiro, 16], // preto → moeda → pilha → alto-falante → onda → "Resultado" (claro)
  [S6Key, 6], // claro → tecla "Skill" cai → mergulho → preto
  [S7Vinyl, 6], // preto → vinil e player → mergulho no rótulo → branco
  [S8Final, 7], // branco → tecla de vidro → comentário → notificação → preto (loop)
];

const Drifting: React.FC<{ C: React.FC }> = ({ C }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <Drift t={t}>
      <C />
    </Drift>
  );
};

export const FULL_DURATION = SCENES.reduce((a, [, d]) => a + d, 0) * FPS;

export const FullTest: React.FC = () => {
  const ready = useFonts();
  if (!ready) return null;
  let from = 0;
  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      {SCENES.map(([C, d], i) => {
        const seq = (
          <Sequence key={i} from={from} durationInFrames={d * FPS}>
            <Drifting C={C} />
          </Sequence>
        );
        from += d * FPS;
        return seq;
      })}
    </AbsoluteFill>
  );
};
