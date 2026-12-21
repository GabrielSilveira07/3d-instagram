# 3d-instagram

Testes de vídeo vertical (1080×1920, 30 fps) em motion 3D contínuo, sem cortes secos, no estilo de um Reels de referência.

Stack: **Remotion** (render frame a frame) + **GSAP** (timeline determinística, com seek por frame) + **Three.js / React Three Fiber** (3D) + **Blender bpy** (modelos GLB) + **FFmpeg** (mux de áudio).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/timeline.ts` | Estado único da animação e timeline GSAP |
| `src/Scene3D.tsx` | Cena 3D: forma com morph, moeda e celular (GLB), onda, slider, eco, pós-processamento |
| `src/MorphTeste.tsx` | Composição: fundo, canvas 3D e textos revelados por máscara |
| `assets/make_models.py` | Gera `coin.glb` e `phone.glb` via Blender bpy, sem interface |
| `public/` | Modelos GLB carregados pelo Remotion |
| `sfx/make_sfx.py` | SFX sintetizados (provisório), sincronizados com a timeline |
| `docs/analise-referencia.md` | Análise quadro a quadro (6 fps) dos 97 s da referência |
| `renders/` | Versões entregues (v1 a v5) |

## Uso

```bash
npm install --legacy-peer-deps
pip install bpy                     # só para regerar os modelos
python3 assets/make_models.py && cp assets/*.glb public/
python3 sfx/make_sfx.py
npx remotion render src/index.ts MorphTeste out/video.mp4
ffmpeg -i out/video.mp4 -i sfx/sfx.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest out/video-sfx.mp4
```

## Histórico

- **v1**: morph moeda → card → pílula → onda → círculo.
- **v2**: luz de ambiente, eco, desfoque de texto, máscara, transições sobrepostas, câmera contínua.
- **v3**: SFX sintetizados e detalhes 3D.
- **v4**: modelos PBR do Blender, bloom e granulação.
- **v5**: câmera orbital, metal com menos estouro, curvas senoidais e slider no padrão Apple.

## Próximos passos (ver `docs/analise-referencia.md`)

- Trocar a órbita por objetos que giram, com push-in e mergulhos (zoom-through).
- Implementar as transições: objeto vira fundo, texto nasce do objeto e objeto ↔ texto.
- Usar desfoque + deslocamento em todas as entradas e saídas de texto, com 0,5 a 1,5 s por ideia.
- Trocar os SFX sintetizados pelos do ElevenLabs (o CDN `elevenlabsusercontent.com` está bloqueado no ambiente atual).

## Vídeo atual: `FullTest` (60 fps, motion blur)

```bash
npx remotion render src/index.ts FullTest out/raw.mp4 --crf=11 --gl=angle --concurrency=6   # com GPU
python3 post/mblur.py out/raw.mp4 out/blur.mp4 0 3515 735-1406,1871-1923,2876-3131          # pip install opencv-python-headless
NOBED=1 OUT=sfx/dinheiro_nobed.wav python3 sfx/mix_dinheiro_eleven.py && python3 sfx/mix_full.py
ffmpeg -i sfx/full_raw.wav -af "acompressor=threshold=-24dB:ratio=2.5:attack=8:release=250:makeup=2,loudnorm=I=-14:TP=-1:LRA=4" -ar 44100 sfx/full_music.wav
ffmpeg -i out/blur.mp4 -i sfx/full_music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k out/final.mp4
```

- Só uma cena: `--frames=a-b`. Prévia rápida: `--scale=0.5 --every-nth-frame=2` e sem `mblur.py`.
- Ícones oficiais: salvar os SVG em `public/icons/` e preencher `file` em `src/full/icons.tsx`.
