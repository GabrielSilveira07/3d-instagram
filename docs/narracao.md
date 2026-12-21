# Narração do vídeo completo (FullTest, 63 s)

Roteiro alinhado às cenas. Ritmo alvo: cerca de 2,4 palavras/s (fala natural de Reels). Cada bloco cabe na janela da cena; as pausas entre blocos já estão previstas.

| Janela | Cena | Fala |
|---|---|---|
| 0,0–5,8 s | Celular → Mac | Por que o seu vídeo parece amador? Não é falta de efeito. São os cortes secos. Zero fluidez. |
| 6,0–13,5 s | Prompt → cartão | Muita gente escreve trinta linhas de prompt e espera milagre. Mas o que muda o resultado não é o prompt. É direção criativa. |
| 14,0–21,5 s | Palavras → carrossel | Cada palavra entra no seu tempo. E o estilo certo transforma um texto comum em algo profissional. |
| 22,0–27,5 s | Slider | Até a legenda responde ao que você quer mostrar. |
| 28,0–36,0 s | Dinheiro → pilha | Olha o caminho do dinheiro. Entrou cem mil. Pra onde foi? Custos, taxas… e sobrou isso. |
| 36,5–43,5 s | Alto-falante → onda → pausa | O som chama atenção. Marca a mudança importante. E às vezes, a pausa diz mais que tudo. |
| 44,0–49,5 s | Tecla Skill | Uma skill faz o resto. Um comando, e o trabalho pesado já está feito. |
| 50,0–55,5 s | Vinil | Trilha e efeitos no mesmo ritmo da imagem. |
| 56,0–62,5 s | Tecla de vidro → comentário | Pronto pra usar. Comenta "motion" que eu te mando o link. |

Texto corrido (para colar no gerador):

> Por que o seu vídeo parece amador? Não é falta de efeito. São os cortes secos. Zero fluidez.
> Muita gente escreve trinta linhas de prompt e espera milagre. Mas o que muda o resultado não é o prompt. É direção criativa.
> Cada palavra entra no seu tempo. E o estilo certo transforma um texto comum em algo profissional.
> Até a legenda responde ao que você quer mostrar.
> Olha o caminho do dinheiro. Entrou cem mil. Pra onde foi? Custos, taxas… e sobrou isso.
> O som chama atenção. Marca a mudança importante. E às vezes, a pausa diz mais que tudo.
> Uma skill faz o resto. Um comando, e o trabalho pesado já está feito.
> Trilha e efeitos no mesmo ritmo da imagem.
> Pronto pra usar. Comenta "motion" que eu te mando o link.

## Gerar no VoiceStudio (no notebook, Ubuntu)

1. Instalar: `curl -fsSL https://voicestudio.sh/install | sh` (ou o `.deb`: `sudo apt install ./VoiceStudio-*-linux-x64.deb`).
2. Abrir o app e deixar baixar o modelo quando ele pedir (Model Manager).
3. **Licença:** o modelo padrão (OmniVoice) é CC-BY-NC, só para uso não comercial. Para vídeo de cliente ou da Tramia, escolha no Model Manager um modelo com licença comercial.
4. Em **Voice cloning**: escolher uma voz pronta, ou gravar 15–30 s da sua voz (sala silenciosa, sem música, sem eco) como referência.
5. Gerar **um arquivo por bloco** da tabela (9 arquivos, `01.wav` … `09.wav`), em português. Assim cada fala entra exatamente na sua cena e dá para regenerar só o bloco que ficar ruim.
6. Exportar em WAV e mandar no chat (zip).

## Como entra na mixagem

`sfx/mix_full.py` recebe os 9 arquivos, encaixa cada um no início da sua janela, abaixa a trilha e os efeitos sob a voz (ducking de ~8 dB) e normaliza tudo em −14 LUFS.
Se algum bloco passar da janela, o vídeo pode ser esticado naquela cena (as cenas são independentes em `src/full/`).
