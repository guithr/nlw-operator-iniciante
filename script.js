lucide.createIcons();

/* ── GSAP intro ── */
window.addEventListener("load", () => {
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from("#nav-el", { opacity: 0, y: -8, duration: 0.7 })
    .to("#hero-el", { opacity: 1, y: 0, duration: 0.9 }, "-=0.4")
    .to("#cards-el", { opacity: 1, y: 0, duration: 0.8 }, "-=0.5")
    .to("#footer-el", { opacity: 1, duration: 0.5 }, "-=0.2");
});

/* ── DOM ── */
const el = {
  apiKey: document.getElementById("api-key"),
  uploadButton: document.getElementById("upload-widget"),
  statusRow: document.getElementById("status-row"),
  statusText: document.getElementById("status-text"),
  videoBox: document.getElementById("video-box"),
  video: document.getElementById("video"),
  downloadBtn: document.getElementById("download-btn"),
  errorToast: document.getElementById("error-toast"),
  errorMsg: document.getElementById("error-msg"),
};

const showStatus = (msg) => {
  el.statusRow.classList.add("show");
  el.statusText.innerText = msg;
};

const hideStatus = () => el.statusRow.classList.remove("show");

const showError = (msg, ms = 5000) => {
  el.errorMsg.innerText = msg;
  el.errorToast.classList.add("show");
  setTimeout(() => el.errorToast.classList.remove("show"), ms);
};

const revealVideo = (url) => {
  el.video.setAttribute("src", url);
  el.video.setAttribute("controls", "");
  el.downloadBtn.href = url;
  el.downloadBtn.classList.add("show");

  /* show the box then animate in */
  el.videoBox.classList.add("ready");
  gsap.to(el.videoBox, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: "expo.out",
    onStart: () => gsap.from(el.videoBox, { y: 24 }),
  });
};

/* ── App logic — preserved exactly ── */
const app = {
  cloudName: "dhgdmbhtj",
  uploadPreset: "upload_video",
  transcriptionURL: "",
  public_id: "",

  waitForTranscription: async () => {
    const maxAttempts = 30;
    for (let i = 0; i < maxAttempts; i++) {
      const url = `https://res.cloudinary.com/${app.cloudName}/raw/upload/v${Date.now()}/${app.public_id}.transcript`;
      try {
        const r = await fetch(url);
        if (r.ok) {
          app.transcriptionURL = url;
          return true;
        }
      } catch (e) {
        console.log("check error", e);
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    return false;
  },

  getTranscription: async () => {
    const r = await fetch(app.transcriptionURL);
    return r.text();
  },

  getViralMoment: async (transcription) => {
    const models = [
      "gemini-2.5-flash",
      "gemini-1.5-flash",
      "gemini-1.5-flash-8b",
    ];
    const apiKey = el.apiKey.value;
    if (!apiKey) throw new Error("API Key é obrigatória");

    const prompt = `Role: You are a professional video editor specializing in viral content.
Task: Analyze the transcription below and identify the most engaging, funny, or surprising segment.
Constraints:
1. Duration: Minimum 30 seconds, Maximum 60 seconds.
2. Format: Return ONLY the start and end string for Cloudinary. Format: so_<start_seconds>,eo_<end_seconds>
3. Examples: "so_10,eo_20" or "so_12.5,eo_45.2"
4. CRITICAL: Do not use markdown, do not use quotes, do not explain. Return ONLY the raw string.

Transcription:
${transcription}`;

    const headers = {
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
    };
    const contents = [{ parts: [{ text: prompt }] }];

    for (const model of models) {
      showStatus(`Consulting ${model}…`);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers,
            body: JSON.stringify({ contents }),
          });
          if (res.status === 429) break;
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          return data.candidates[0].content.parts[0].text
            .replace(/```/g, "")
            .replace(/json/g, "")
            .trim();
        } catch (e) {
          if (attempt === 3) break;
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        }
      }
    }
    throw new Error("All models unavailable. Wait a moment and try again.");
  },
};

/* ── Cloudinary Widget ── */
const myWidget = cloudinary.createUploadWidget(
  {
    cloudName: app.cloudName,
    uploadPreset: app.uploadPreset,
    theme: "minimal",
    styles: {
      palette: {
        window: "#1A1A18",
        sourceList: "#1A1A18",
        activeTab: "#7C5AF0",
        action: "#7C5AF0",
        inactiveTabIcon: "#5A5850",
        menuIcons: "#5A5850",
        link: "#A87DFF",
        textDark: "#000000",
        textLight: "#EDECE8",
        background: "#111110",
      },
    },
  },
  async (error, result) => {
    if (!error && result && result.event === "success") {
      app.public_id = result.info.public_id;

      try {
        showStatus("Aguardando transcrição…");

        const isReady = await app.waitForTranscription();
        if (!isReady) throw new Error("A transcrição demorou demais.");

        showStatus("Gerando momento viral com IA…");
        const transcription = await app.getTranscription();
        const viralMoment = await app.getViralMoment(transcription);
        const viralMomentURL = `https://res.cloudinary.com/${app.cloudName}/video/upload/${viralMoment}/${app.public_id}.mp4`;

        hideStatus();
        revealVideo(viralMomentURL);
      } catch (e) {
        hideStatus();
        showError(e.message || "Erro inesperado");
        console.error(e);
      }
    }
  },
);

/* ── Upload button ── */
el.uploadButton.addEventListener("click", () => {
  if (!el.apiKey.value.trim()) {
    el.apiKey.focus();
    el.apiKey.parentElement.style.borderColor = "rgba(242,107,107,0.5)";
    el.apiKey.parentElement.style.boxShadow = "0 0 0 3px rgba(242,107,107,0.1)";
    setTimeout(() => {
      el.apiKey.parentElement.style.borderColor = "";
      el.apiKey.parentElement.style.boxShadow = "";
    }, 2000);
    showError("Insira sua Gemini API Key primeiro.", 3000);
    return;
  }
  myWidget.open();
});
