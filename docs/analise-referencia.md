# Análise da referência (Instagram, 9:16, 97s) — quadro a quadro a 6fps

## Padrões globais
- Câmera: não orbita. Objetos giram; câmera faz push-in lento (3–8% por cena). Movimento brusco só em mergulhos (~0,3s).
- 4 transições:
  1. Zoom-through: câmera mergulha em lente/tela/objeto, que vira o próximo.
  2. Objeto vira fundo: tela ou círculo escala até preencher o quadro (troca escuro/claro).
  3. Texto nasce do objeto: objeto encolhe/desfoca, texto sai dele.
  4. Objeto vira texto (e o inverso): letra/palavra se deforma em objeto (ex.: "dinheiro" → moeda).
- Desfoque como cola: toda entrada vem desfocada + deslocada 20–40px; toda saída desfoca. Sem fade puro.
- Letras entram em onda (por caractere, deslocamento vertical e rotação leve).
- UI funcional: slider, cursor, campo de texto e seleção agem sobre o conteúdo.
- Ritmo: 0,5–1,5s por ideia.
- Luz: fundo escuro com vinheta radial, um brilho pontual no canto dos objetos, metal com pouca reflexão de ambiente.
- Paleta: só preto, branco e cinzas. Tipografia: sans pesada (estilo SF Pro Display Bold) + cursiva de acento.
- Destaques: caixa branca/preta atrás da palavra (marca-texto), sublinhado desenhado.

## 0–30s
| Tempo | Evento | Técnica |
|---|---|---|
| 0,0–1,5 | Pilha de moedas gira → lente com símbolo Claude; texto "Por que" → "animações" → "Claude" | Rotação 3D do objeto; texto troca por desfoque + deslocamento |
| 1,7–2,3 | Mergulho na lente → câmera traseira do iPhone | Zoom-through com desfoque radial |
| 2,3–3,7 | iPhone recua e gira; "Comerciais da Apple" | Afastamento + rotação Y |
| 3,8–4,8 | iPhone de perfil, volta com tela branca que cresce até virar fundo | Objeto vira fundo |
| 5,0–7,2 | Mac com rosto entra girando, troca expressões; "com cara de I.A?" | Entrada com rotação; texto palavra a palavra |
| 7,3–7,5 | Mergulho na tela do Mac → fundo escuro | Zoom-through |
| 7,5–9,0 | Campo de prompt nasce de um ponto, digita "Descreva a cena" | Cursor piscando, digitação |
| 9,0–12,0 | Campo vira cartão de vidro com "30 linhas de prompt" | Vidro fosco, borda clara, brilho no canto, inclinação 3D |
| 12,0–13,0 | Cartão encolhe, "direção" sai de dentro | Texto nasce do objeto |
| 13,0–16,0 | "direção criativa" → "3 palavras" → "Deixa mais profissional." | Letras em onda; saída com eco vertical |
| 16,3–19,8 | Ícone Claude + carrossel de estilos de fonte em "Profissional" | Carrossel vertical com camadas desfocadas |
| 19,8–21,5 | "Profissional" em cursiva com sublinhado desenhado | Traço animado |
| 21,5–24,8 | "a legenda pulando", "palavra por palavra", "efeito sonoro" | Palavras com pulo + desfoque |
| 24,8–25,7 | Vírgula gigante com anéis de onda; círculo cresce até o fundo claro | Objeto vira fundo |
| 25,8–28,8 | "Legenda" + slider escuro em pílula com botão branco arrastado por cursor; texto cresce junto | UI funcional ligada ao texto |
| 28,8–30,0 | Desfoque → "aquela palavra" com cursor de seleção | Seleção estilo editor |

## 30–60s
| Tempo | Evento | Técnica |
|---|---|---|
| 30,0–31,7 | "palavra" recebe caixa preta (seleção); entra "que muda o sentido." com sublinhado | Marca-texto preenchendo da esquerda; sublinhado desenhado |
| 31,7–32,3 | Tudo desfoca e sobe; "Faturei" digitado | Saída por desfoque + digitação |
| 32,3–33,3 | "100 mil" entra com sublinhado curvo | Escala + traço animado |
| 33,3–33,7 | "Faturei" rola para "Lucrei" | Troca vertical tipo contador/roleta |
| 34,5–35,0 | Ponto preto no "o" cresce em círculo e engole o quadro → fundo escuro | Objeto vira fundo (detalhe tipográfico vira transição) |
| 35,0–36,3 | "A diferença tá no verbo." + "Lucrei" em caixa branca | Marca-texto invertido |
| 36,3–36,7 | Caixa some letra a letra com cursor; "Lucrei" encolhe | Desmontagem por caractere |
| 36,8–39,3 | "Vendedor de curso / 100 mil / Lucrei"; cursor reduz "Lucrei" → "letra pequena." | Cursor como agente narrativo |
| 39,5–40,3 | Rolo de filme 3D atravessa com bolas; "Animações" | Objeto 3D cruzando o quadro em perspectiva |
| 40,5–41,0 | Bola de basquete sai do filme e cai virando o "o" de "Um erro" | Objeto vira letra |
| 41,2–43,5 | "muito comum" → "Ilustrar uma palavra solta"; "solta" balança e desliza | Física leve na palavra |
| 43,7–44,2 | "dinheiro" monta letra a letra com letras pulando | Letras em onda |
| 44,3–44,8 | "dinheiro" estica em perspectiva e o "o" vira moeda R$ | Texto vira objeto |
| 44,8–46,3 | Moeda gira em Y com brilho de borda, cresce | Rotação 3D com reflexo de aro |
| 46,3–47,0 | Fundo clareia; moeda cai deitada com sombra de contato | Troca de fundo + queda |
| 47,3–49,8 | Moedas chovem e empilham; "O caminho do dinheiro" → "Entrou R$100 mil" | Física de empilhamento, quique leve |
| 50,0–51,0 | "Pra onde foi?" com setas "Custos / Taxas"; moedas voam para os lados | Explosão lateral |
| 51,0–52,2 | Sobra uma moeda girando; "Sobrou" | Redução ao essencial |
| 52,3–52,8 | Fundo escurece; moeda vira alto-falante | Morph objeto → objeto com crossfade de fundo |
| 52,8–54,2 | Alto-falante com anéis pulsando; "Efeitos sonoros" | Pulso sincronizado ao áudio |
| 54,3–54,8 | Mergulho no alto-falante → forma de onda horizontal | Zoom-through |
| 55,0–56,7 | Onda com cursor de playhead; "Chamar atenção" | Playhead varrendo, pico ilumina |
| 56,8–57,2 | Pico vira ponto de luz → círculo branco engole → fundo claro | Objeto vira fundo |
| 57,2–58,2 | Onda escura no claro; "Mudança importante" | Inversão de cor |
| 58,2–58,7 | Onda colapsa em ícone de pausa; "Pausa" | Objeto vira ícone |
| 58,8–59,3 | Barras da pausa se afastam e viram colchetes; pontos entram | Ícone vira moldura |
| 59,3–60,0 | "Resultado R$ • • • •" com pontos pulando | Suspense por pontos animados |

## 60–97s
| Tempo | Evento | Técnica |
|---|---|---|
| 60,0–61,7 | "Resultado R$ ••••" com pontos pulando em sequência | Loop de suspense |
| 61,8–62,7 | Pontos se juntam e viram moeda R$; "Resultado" desfoca | Ícone/texto vira objeto |
| 62,8–63,3 | Fundo escurece enquanto a moeda cresce e desfoca | Crossfade de fundo + push-in |
| 63,3–64,3 | Moeda vira cronômetro "01:00" com ponteiro de luz girando; "de silêncio." | Objeto vira objeto (contorno da moeda = mostrador) |
| 64,4–64,7 | Painel branco entra em diagonal e varre o quadro → fundo claro | Wipe diagonal 3D (painel inclinado) |
| 64,7–67,2 | Mac com rosto: sorri, pisca, fica triste; "pra tirar essa cara" → "edição feita por I.A" | Expressões trocadas; texto palavra a palavra |
| 67,2–67,6 | Mac se desintegra em fatias/pixels para cima | Dissolução por fatias |
| 67,6–68,3 | Cursor arrasta; bloco desfocado cai e vira tecla preta "Skill" | Objeto entra desfocado com rotação e assenta |
| 68,3–70,2 | Tecla "Skill" gira até ficar de frente; "pro Claude" | Rotação 3D com assentamento suave |
| 70,2–70,5 | Mergulho na tecla → fundo escuro | Zoom-through (tampa da tecla vira quadro) |
| 70,5–73,3 | Cards de portfólio em grade 2x2 (@osantosslucas), trocando conteúdo | Grade com troca escalonada |
| 73,3–75,2 | Grade gira em perspectiva e vira faixa horizontal de timeline com forma de onda e playhead | Grade vira timeline de editor |
| 75,2–75,6 | Timeline desfoca e sobe; "2D" surge | Desfoque + escala |
| 75,6–76,6 | "2D" extrudado em 3D, leve push-in | Tipografia 3D |
| 76,7–77,4 | "2" gira e vira "3" → "3D" com volume e metal | Troca de caractere por rotação 3D |
| 77,5–77,7 | "3D" desliza para a direita e vira forma de onda | Texto vira objeto |
| 77,7–79,0 | Onda com playhead; "efeitos sonoros" | Playhead varrendo |
| 79,0–79,5 | Onda colapsa em figura de pássaro/asa que gira → disco de vinil | Morph orgânico |
| 79,5–82,4 | Disco de vinil girando, anel tracejado, "NBSPLV / The Lost Soul Down" com barra de progresso | UI de player de música |
| 82,5–83,0 | Câmera mergulha no rótulo do disco (rótulo espelhado, gira) | Zoom-through |
| 83,0–83,2 | Rótulo vira foto circular do autor | Objeto vira avatar |
| 83,2–86,5 | Avatar com ícone de microfone, onda atrás; "eu tô te contando sem nem abrir a boca." | Onda passando atrás do avatar |
| 86,5–88,3 | Avatar se duplica: segunda cópia em cinza com linhas; "Essa voz é clonada." | Duplicação com tratamento de clone |
| 88,4–88,8 | Tudo desfoca; tecla "Skill" de vidro aparece | Desfoque cruzado |
| 88,8–90,5 | Tecla de vidro com 4 ícones orbitando (Aa, onda, nota, cubo) que entram nela | Ícones convergem para o objeto |
| 90,5–92,2 | Selo de check na tecla; "Pronto pra usar." | Confirmação |
| 92,3–92,7 | Tecla sobe e desfoca; campo de comentário aparece | Desfoque cruzado |
| 92,7–94,5 | Cursor clica; "Comenta" + digitação "EDIÇÃO"; clique em enviar | UI funcional, CTA |
| 94,6–95,0 | Tudo some; cursor amplia e vira seta de envio | Ícone vira objeto |
| 95,0–96,0 | Notificação de DM "Skill de edição — Abrir link" | Card estilo iOS |
| 96,0–96,3 | Card encolhe até virar o ícone Claude | Objeto vira ícone |
| 96,3–97,0 | Ícone vira a pilha de moedas do início; "Por que" | Loop perfeito: fim = primeiro quadro |

## Padrões novos (60–97s)
- Loop: o último quadro é o primeiro, para o vídeo recomeçar sem emenda.
- Wipe diagonal com painel 3D como alternativa ao círculo que vira fundo.
- Dissolução por fatias/pixels para retirar um objeto.
- Troca de caractere por rotação 3D (2 → 3).
- Ícones orbitando e convergindo para um objeto central.
- CTA no fim conduzido pelo cursor: comentário, envio, DM.
- Objetos recorrentes como fio condutor: moeda (3x), Mac (2x), tecla Skill (2x), forma de onda (4x).

# Referência 2 — motion design gráfico (16:9, 15 s, 30 fps)
Outra linguagem: 2D plano, cinco cores chapadas, tudo dirigido por impacto e ritmo. Loudness −14,1 LUFS.

| Tempo | O que acontece | Técnica |
|---|---|---|
| 0–1,5 | Bola cai e quica numa linha | Achatar/esticar, linha que ondula no contato, riscos de impacto, rastro pontilhado |
| 1,5–2,9 | "MAKE IT MOVE." | Bola vira o fundo; letras sobem de máscara e mudam de largura; ponto final vira a próxima cena |
| 3,0–4,3 | Círculo → quadrado → triângulo → cruz → estrela → hexágono | Morph a cada ~0,14 s com duas cópias atrasadas em outras cores |
| 4,4–5,9 | Quadrado vira cubo, divide, gira, explode | 2D → 3D no mesmo contorno; mergulho num dos blocos |
| 6,0–7,3 | Rosquinha em retícula de pontos | Meio-tom animado por profundidade |
| 7,4–8,7 | Faixas listradas se cruzando | Traços com máscara progressiva e sobreposição |
| 9,0–10,4 | Botão liga/desliga → painel | Cursor, riscos no clique, contador em roleta, blocos que entram em grade |
| 10,5–11,8 | Alvo, sol, olho, pontos, órbita, vinil, velocidade | **Corte com encaixe**: círculo central fixo, um corte a cada ~0,2 s |
| 11,9–15 | "MOTION REEL '26." | Bola vira a letra, bate nas palavras e pousa como ponto |

O que foi trazido: bola e palavras carimbadas (`S3Words`), riscos de impacto (`motion.tsx`), cortes com encaixe (`S7bCuts`), deformação no pouso (`S6Key`), desfoque em tudo (`CameraMotionBlur` + `post/mblur.py`).
O que ainda cabe: morph de formas com cópias atrasadas, retícula 3D, faixas com sobreposição, contador em roleta em "R$ 100 mil".
