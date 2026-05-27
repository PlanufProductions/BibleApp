import { useRef, useState } from "react";

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultLike[];
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function speechRecognitionAvailable(): boolean {
  return typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

interface SpeechInputProps {
  onText: (text: string) => void;
  className?: string;
}

export function SpeechInput({ onText, className = "" }: SpeechInputProps) {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [listening, setListening] = useState(false);
  const [unsupported] = useState(!speechRecognitionAvailable());

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  function startListening() {
    if (unsupported) return;
    if (listening) {
      stopListening();
      return;
    }
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = "en-GB";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result?.isFinal) transcript += result[0].transcript;
      }
      if (transcript.trim()) onText(transcript.trim());
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  return (
    <button
      className={`dictate-button ${listening ? "listening" : ""} ${className}`}
      type="button"
      disabled={unsupported}
      aria-label={unsupported ? "Speech recognition is unavailable in this browser" : "Use in-app speech to text"}
      title={unsupported ? "Speech recognition is unavailable in this browser" : "Use in-app speech to text"}
      onClick={startListening}
    >
      <span className="mic-icon" aria-hidden="true">
        <span className="mic-capsule" />
      </span>
      <span className="sr-only">{listening ? "Listening" : "Start dictation"}</span>
    </button>
  );
}
