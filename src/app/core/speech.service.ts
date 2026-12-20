import { Injectable, signal } from '@angular/core';

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
};

@Injectable({ providedIn: 'root' })
export class SpeechService {
  private readonly Recognition: RecognitionCtor | undefined =
    (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;

  readonly canSpeak = 'speechSynthesis' in window;
  readonly canListen = !!this.Recognition;
  readonly listening = signal(false);

  speak(text: string): void {
    if (!this.canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\//g, ', '));
    u.lang = 'en-US';
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  /** Resolves with recognised alternatives (may be empty). */
  listen(): Promise<string[]> {
    if (!this.Recognition) return Promise.resolve([]);
    const rec = new this.Recognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    this.listening.set(true);
    return new Promise((resolve) => {
      let result: string[] = [];
      rec.onresult = (e) => {
        result = Array.from(e.results[0]).map((a) => a.transcript);
      };
      rec.onerror = () => undefined;
      rec.onend = () => {
        this.listening.set(false);
        resolve(result);
      };
      rec.start();
    });
  }
}
