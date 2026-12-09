export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function canListen(): boolean {
  return typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function speak(text: string, lang: "ru-RU" | "en-IE", rate = 0.96): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  if (preferred) utter.voice = preferred;
  window.speechSynthesis.speak(utter);
}

export function stopSpeak(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

export function listenOnce(
  lang: "ru-RU" | "en-IE",
  handlers: {
    onPartial: (text: string) => void;
    onFinal: (text: string) => void;
    onEnd: () => void;
    onError: (message: string) => void;
  },
): { stop: () => void } {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) {
    handlers.onError("Распознавание речи в этом браузере недоступно. Напишите ответ.");
    handlers.onEnd();
    return { stop() {} };
  }
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  rec.onresult = (event) => {
    let interim = "";
    let finalText = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0]?.transcript ?? "";
      if (event.results[i].isFinal) finalText += piece;
      else interim += piece;
    }
    if (interim) handlers.onPartial(interim);
    if (finalText) handlers.onFinal(finalText);
  };
  rec.onerror = (event) => {
    const code = event.error;
    const message =
      code === "not-allowed"
        ? "Нет доступа к микрофону. Разрешите его в настройках Safari или напишите ответ."
        : code === "no-speech"
          ? "Речь не услышана. Попробуйте ещё раз или напишите."
          : "Микрофон сейчас недоступен. Можно ответить текстом.";
    handlers.onError(message);
  };
  rec.onend = () => handlers.onEnd();
  try {
    rec.start();
  } catch {
    handlers.onError("Не удалось включить микрофон. Напишите ответ.");
    handlers.onEnd();
  }
  return {
    stop() {
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    },
  };
}
