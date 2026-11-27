import { useCallback, useRef, useState } from "react";

export function useSound() {
  const [enabled, setEnabled] = useState(true);
  const context = useRef<AudioContext | null>(null);
  const get = () => {
    context.current ??= new AudioContext();
    if (context.current.state === "suspended") context.current.resume();
    return context.current;
  };
  const tone = useCallback((kind: "click" | "correct" | "wrong" | "win" | "tick" | "blueprint-correct" | "blueprint-wrong") => {
    if (!enabled) return;
    const ctx = get();
    if (kind === "blueprint-correct") {
      const start = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const noteStart = start + index * 0.05;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        gain.gain.setValueAtTime(0.04, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3 + index * 0.05);
        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start(noteStart);
        oscillator.stop(start + 0.3 + index * 0.05);
      });
      return;
    }
    if (kind === "wrong" || kind === "blueprint-wrong") {
      const start = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.075, start);
      master.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      master.connect(ctx.destination);
      [196, 142].forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const noteStart = start + index * 0.085;
        oscillator.type = index ? "square" : "sawtooth";
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.58, noteStart + 0.24);
        gain.gain.setValueAtTime(index ? 0.42 : 0.72, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.26);
        oscillator.connect(gain).connect(master);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + 0.27);
      });
      return;
    }
    const map = { click: [620], correct: [440, 660, 880], win: [523, 659, 784, 1047], tick: [980] } as const;
    map[kind].forEach((frequency, index) => {
      const start = ctx.currentTime + index * 0.075;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = kind === "tick" ? "square" : "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(kind === "tick" ? 0.035 : 0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (kind === "win" ? 0.32 : 0.16));
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.38);
    });
  }, [enabled]);
  return { enabled, toggle: () => setEnabled(v => !v), tone };
}
