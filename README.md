# ClipMaker 🎬

Extrai automaticamente o **momento mais viral** de qualquer vídeo usando inteligência artificial. Você faz o upload — o Gemini lê a transcrição e devolve o clipe de 30–60 segundos mais engajante, pronto para postar.

---

> Projeto desenvolvido durante o **NLW Operator** da [Rocketseat](https://rocketseat.com.br) — Next Level Week, evento online gratuito e intensivo focado em aprender programação na prática. Esta é a 22ª edição, sempre trazendo conteúdo alinhado ao que o mercado exige.

## Como funciona

```
Você faz upload  →  Cloudinary transcreve  →  Gemini analisa  →  Clipe extraído
```

1. O vídeo é enviado para o **Cloudinary**, que gera automaticamente uma transcrição de texto
2. A transcrição é passada para o **Google Gemini**, que identifica o segmento mais engajante
3. O Cloudinary recorta o vídeo nos timestamps retornados pelo Gemini
4. O clipe aparece direto no browser, pronto para download

---

## Pré-requisitos

Você vai precisar de contas em dois serviços — ambos têm plano gratuito:

| Serviço | O que faz | Link |
|---|---|---|
| Google AI Studio | Fornece a API Key do Gemini | [aistudio.google.com](https://aistudio.google.com) |
| Cloudinary | Upload, transcrição e recorte do vídeo | [cloudinary.com](https://cloudinary.com) |

---

## Configuração do Cloudinary

Antes de usar, você precisa configurar um **Upload Preset** no Cloudinary com transcrição ativada.

### Passo a passo

1. Acesse [console.cloudinary.com](https://console.cloudinary.com) e faça login
2. Vá em **Settings → Upload → Upload presets**
3. Clique em **Add upload preset**
4. Configure:
   - **Preset name:** `upload_video` (ou o nome que preferir)
   - **Signing mode:** `Unsigned`
5. Na aba **Media Analysis**, ative a opção **Transcription**
6. Salve o preset
7. Anote seu **Cloud Name** (aparece no Dashboard, canto superior esquerdo)

### Atualizando o código

Abra o arquivo `script.js` e localize o objeto `app` no JavaScript. Substitua os dois valores:

```javascript
const app = {
  cloudName:    "SEU_CLOUD_NAME",   // ← seu Cloud Name aqui
  uploadPreset: "SEU_PRESET",       // ← nome do preset aqui
  ...
}
```

---

## Obtendo a API Key do Gemini

1. Acesse [aistudio.google.com](https://aistudio.google.com)
2. Faça login com sua conta Google
3. Clique em **Get API key → Create API key**
4. Copie a chave gerada

> A chave começa com `AIza...` e é colada diretamente no campo do app — ela não fica salva em nenhum lugar.

---

## Como usar

1. Abra o arquivo `clipmaker-v4.html` no browser (ou suba em qualquer hospedagem estática)
2. Cole sua **Gemini API Key** no campo da esquerda
3. Clique em **Select File** e escolha seu vídeo
4. Aguarde — o status vai atualizar em tempo real:
   - `Aguardando transcrição…` — Cloudinary está processando o áudio
   - `Consulting gemini-2.5-flash…` — IA analisando o conteúdo
5. Quando pronto, a caixa do vídeo aparece automaticamente com o clipe extraído
6. Clique em **Download clip** para salvar

---

## Formatos de vídeo suportados

`MP4` `MOV` `AVI` `WebM` `MKV`

O Cloudinary aceita a maioria dos formatos de vídeo modernos. Recomenda-se MP4 para melhor compatibilidade.

---

## Estrutura do projeto

```
clipmaker/
├── index.html        # Estrutura e markup da página
├── style.css         # Estilos, temas e animações
├── script.js         # Lógica da aplicação (Gemini + Cloudinary)
├── draw.excalidraw   # Diagrama de arquitetura do projeto
└── README.md         # Este arquivo
```

---

## Arquitetura do código

### Objeto `app`

Centraliza toda a lógica de negócio:

```javascript
const app = {
  cloudName,        // Cloud Name do Cloudinary
  uploadPreset,     // Nome do Upload Preset
  transcriptionURL, // URL da transcrição (preenchida automaticamente)
  public_id,        // ID do vídeo no Cloudinary (preenchido após upload)

  waitForTranscription(),  // Aguarda até 60s pela transcrição
  getTranscription(),      // Busca o texto da transcrição
  getViralMoment(texto),   // Envia para o Gemini e retorna os timestamps
}
```

### Fluxo do widget callback

```javascript
// Após upload bem-sucedido:
1. waitForTranscription()          // polling a cada 2s, até 30 tentativas
2. getTranscription()              // fetch do arquivo .transcript
3. getViralMoment(transcription)   // chamada ao Gemini
4. Monta a URL com os timestamps   // ex: .../so_12,eo_48/video.mp4
5. Exibe o vídeo recortado
```

### Fallback de modelos Gemini

Se um modelo retornar erro `429` (rate limit), o código tenta automaticamente o próximo:

```
gemini-2.5-flash  →  gemini-1.5-flash  →  gemini-1.5-flash-8b
```

### URL de recorte do Cloudinary

O Gemini retorna uma string no formato `so_12,eo_48` (start offset / end offset). Essa string é inserida diretamente na URL do Cloudinary, que faz o recorte na hora:

```
https://res.cloudinary.com/{cloud}/video/upload/so_12,eo_48/{public_id}.mp4
```

---

## Solução de problemas

| Sintoma | Causa provável | Solução |
|---|---|---|
| `A transcrição demorou demais` | Transcrição não ativada no preset | Ativar **Transcription** no Upload Preset |
| `HTTP 429` | Rate limit do Gemini | Aguardar 1 minuto; o fallback de modelos já tenta automaticamente |
| `HTTP 400` | API Key inválida | Verificar se a chave está correta e ativa |
| Vídeo não aparece | `cloudName` ou `uploadPreset` errado | Conferir os valores no objeto `app` |
| Upload não abre | Sem API Key inserida | Preencher o campo antes de clicar em Upload |

---

## Tecnologias utilizadas

- **Google Gemini API** — análise de transcrição e identificação do momento viral
- **Cloudinary** — upload, transcrição automática e recorte de vídeo por URL
- **GSAP** — animações de entrada e transição do player
- **Lucide Icons** — ícones SVG
- **Excalidraw** — diagramação do fluxo e arquitetura do projeto
- **Claude (claude.ai)** — assistente de desenvolvimento: arquitetura, código e design da interface

---

## Licença

Este projeto foi desenvolvido para fins educacionais durante o NLW Operator da Rocketseat.