"use client";

import { useEffect, useRef } from "react";

import { useBackgroundMusic } from "./BackgroundMusicContext";

const eventTypes: Array<keyof DocumentEventMap> = [
  "pointerdown",
  "touchstart",
  "keydown",
];

const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { volume, sfxEnabled } = useBackgroundMusic();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return undefined;
    }

    const tryPlay = () => {
      if (!audio.paused) {
        return;
      }

      audio.play().catch(() => {
        /* Autoplay can be blocked until user interacts */
      });
    };

    const handleFirstInteraction = () => {
      tryPlay();
      eventTypes.forEach((type) =>
        document.removeEventListener(type, handleFirstInteraction)
      );
    };

    tryPlay();

    eventTypes.forEach((type) =>
      document.addEventListener(type, handleFirstInteraction, { once: true })
    );

    return () => {
      eventTypes.forEach((type) =>
        document.removeEventListener(type, handleFirstInteraction)
      );
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = sfxEnabled ? volume : 0;
  }, [sfxEnabled, volume]);

  return (
    <audio
      ref={audioRef}
      src="/sfx/BGM/MusicSTIN.mp3"
      loop
      preload="auto"
      aria-hidden
      style={{ display: "none" }}
    />
  );
};

export default BackgroundMusic;
