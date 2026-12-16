import { useCallback, useEffect, useRef, useState } from "react";

const preference = "little-botanists:narration";

export function useGardenNarration() {
  const speech = window.speechSynthesis;
  const supported = Boolean(speech && window.SpeechSynthesisUtterance);
  const [enabled, setEnabled] = useState(() => localStorage.getItem(preference) !== "off");
  const [speaking, setSpeaking] = useState(null);
  const allowed = useRef(enabled);
  const nearby = useRef(null);
  const attempted = useRef(false);
  const current = useRef(null);

  const stop = useCallback(() => {
    if (!current.current) return;
    current.current.onstart = null;
    current.current.onend = null;
    current.current.onerror = null;
    current.current = null;
    speech.cancel();
    setSpeaking(null);
  }, [speech]);

  const play = useCallback((plant, manual = false) => {
    if (!supported || !plant) return;
    if (!manual && (!allowed.current || attempted.current || navigator.userActivation?.hasBeenActive === false)) return;

    stop();
    if (nearby.current?.id === plant.id) attempted.current = true;
    const utterance = new SpeechSynthesisUtterance(plant.name + ". " + plant.fact + " " + plant.prompt);
    utterance.rate = 0.88;
    utterance.lang = "en";
    current.current = utterance;

    utterance.onstart = () => {
      if (current.current === utterance) setSpeaking(plant.id);
    };
    utterance.onend = () => {
      if (current.current !== utterance) return;
      current.current = null;
      setSpeaking(null);
    };
    utterance.onerror = (event) => {
      if (current.current !== utterance) return;
      current.current = null;
      if (event.error === "not-allowed") attempted.current = false;
      setSpeaking(null);
    };
    speech.speak(utterance);
  }, [speech, stop, supported]);

  const announce = useCallback((plant) => {
    if (nearby.current?.id === plant?.id) return;
    nearby.current = plant;
    attempted.current = false;
    stop();
    if (plant) play(plant);
  }, [play, stop]);

  function toggleNarration() {
    const next = !allowed.current;
    allowed.current = next;
    localStorage.setItem(preference, next ? "on" : "off");
    setEnabled(next);
    if (next) {
      attempted.current = false;
      play(nearby.current);
    } else {
      stop();
    }
  }

  useEffect(() => {
    if (!supported) return;

    const activate = () => play(nearby.current);
    window.addEventListener("click", activate);
    window.addEventListener("keydown", activate);
    return () => {
      window.removeEventListener("click", activate);
      window.removeEventListener("keydown", activate);
      stop();
      nearby.current = null;
      attempted.current = false;
    };
  }, [play, stop, supported]);

  return { announce, enabled, play, speaking, stop, supported, toggleNarration };
}
