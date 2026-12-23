export interface Listener {
  /** True once it's recording. False if the visitor said no. */
  ready: Promise<boolean>;
  /** How loud the voice is, from 0 to 1. */
  level: (seconds: number) => number;
  pause: (paused: boolean) => void;
  /** Stops, and gives back what it heard. */
  finish: () => Promise<string>;
  cancel: () => void;
}

interface Recognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onaudiostart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
}

type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const samples = [
  "Can you send me the photos from Saturday when you get a chance?",
  "Let's move the meeting to Thursday, since half the team is out.",
  "Remind me to water the plants before we leave on Friday.",
  "Running ten minutes late, start without me and I'll catch up.",
];

let turn = 0;
let unavailable = false;

/** A made-up voice, for browsers where the real one can't be measured. */
function pretendLevel(seconds: number) {
  const syllable = Math.sin(seconds * 11) * 0.5 + 0.5;
  return syllable * (0.55 + 0.45 * Math.sin(seconds * 2.7));
}

/** Browsers leave out capitals and the last period. Yap doesn't. */
export function hear(words: string) {
  const text = words.trim().replace(/\s+/g, " ").replace(/\bi\b/g, "I");
  if (!text) return "";
  const sentence = text[0].toUpperCase() + text.slice(1);
  return /[.?!…]$/.test(sentence) ? sentence : `${sentence}.`;
}

/** Hears a sample sentence, whatever is said. */
function startSample(): Listener {
  return {
    ready: Promise.resolve(true),
    level: pretendLevel,
    pause: () => {},
    cancel: () => {},
    finish: async () => {
      await new Promise((done) => setTimeout(done, 900));
      return samples[turn++ % samples.length];
    },
  };
}

/** Measures the microphone. Phones can't share it with speech recognition. */
function measure() {
  let read = pretendLevel;
  let stopped = false;
  let close = () => {};
  if (window.matchMedia("(pointer: fine)").matches && navigator.mediaDevices) {
    // Only when it's already allowed, so nobody is asked twice.
    navigator.permissions
      .query({ name: "microphone" as PermissionName })
      .then(({ state }) => {
        if (state !== "granted") throw new Error("Not allowed yet");
        return navigator.mediaDevices.getUserMedia({ audio: true });
      })
      .then((stream) => {
        const context = new AudioContext();
        close = () => {
          stream.getTracks().forEach((track) => track.stop());
          void context.close();
        };
        if (stopped) return close();
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        context.createMediaStreamSource(stream).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        let smooth = 0;
        read = () => {
          analyser.getFloatTimeDomainData(samples);
          const power = samples.reduce((sum, sample) => sum + sample * sample, 0);
          const loudness = Math.min(1, Math.sqrt(power / samples.length) * 9);
          smooth += (loudness - smooth) * (loudness > smooth ? 0.5 : 0.15);
          return smooth;
        };
      })
      .catch(() => {});
  }
  return {
    level: (seconds: number) => read(seconds),
    stop: () => {
      stopped = true;
      close();
    },
  };
}

export function startListening(): Listener {
  const { SpeechRecognition, webkitSpeechRecognition } = window as RecognitionWindow;
  const Speech = SpeechRecognition ?? webkitSpeechRecognition;
  if (!Speech || unavailable) return startSample();

  const recognition = new Speech();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = navigator.language || "en-US";

  /** What it heard before it last restarted, and since. */
  let before = "";
  let current = "";
  let state: "on" | "paused" | "done" = "on";
  let fallback: Listener | null = null;
  let meter: ReturnType<typeof measure> | null = null;
  let settle: (ready: boolean) => void = () => {};
  let finished: () => void = () => {};
  const ready = new Promise<boolean>((resolve) => (settle = resolve));
  const heard = () => `${before} ${current}`.trim();

  recognition.onaudiostart = () => {
    if (state === "done") return;
    meter ??= measure();
    settle(true);
  };
  recognition.onresult = ({ results }) => {
    current = Array.from(results, (result) => result[0].transcript.trim()).join(" ");
  };
  recognition.onerror = ({ error }) => {
    if (error === "no-speech" || error === "aborted") return;
    // The next press types a sample instead of asking again.
    unavailable = true;
    const refused = error === "not-allowed";
    if (!refused) fallback = startSample();
    state = "done";
    meter?.stop();
    settle(!refused);
  };
  recognition.onend = () => {
    before = heard();
    current = "";
    // Browsers stop by themselves after a silence.
    if (state === "on") recognition.start();
    else finished();
  };
  recognition.start();

  return {
    ready,
    level: (seconds) => (fallback ?? meter)?.level(seconds) ?? 0,
    pause: (paused) => {
      if (state === "done") return;
      state = paused ? "paused" : "on";
      if (paused) recognition.stop();
      else {
        try {
          recognition.start();
        } catch {
          // Still stopping. It starts again when it ends.
        }
      }
    },
    finish: async () => {
      meter?.stop();
      if (fallback) return fallback.finish();
      const wasPaused = state === "paused";
      state = "done";
      if (!wasPaused) {
        const ended = new Promise<void>((resolve) => (finished = resolve));
        recognition.stop();
        await Promise.race([ended, new Promise((done) => setTimeout(done, 3000))]);
      }
      // It can also fail while it's finishing.
      return fallback ? (fallback as Listener).finish() : heard();
    },
    cancel: () => {
      state = "done";
      meter?.stop();
      recognition.abort();
      settle(false);
    },
  };
}
