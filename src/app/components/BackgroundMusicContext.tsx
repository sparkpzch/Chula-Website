"use client";

import {
  createContext,
  PropsWithChildren,
  ReactElement,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

interface BackgroundMusicContextValue {
  volume: number;
  setVolume: (value: number) => void;
  sfxEnabled: boolean;
  setSfxEnabled: (value: boolean) => void;
}

const BackgroundMusicContext = createContext<
  BackgroundMusicContextValue | undefined
>(undefined);

export function BackgroundMusicProvider({
  children,
}: PropsWithChildren): ReactElement {
  const [volume, setVolumeState] = useState(0.25);
  const [sfxEnabled, setSfxEnabledState] = useState(true);

  const setVolume = useCallback((value: number) => {
    const clampedValue = Math.max(0, Math.min(1, value));
    setVolumeState(clampedValue);
  }, []);

  const setSfxEnabled = useCallback((value: boolean) => {
    setSfxEnabledState(Boolean(value));
  }, []);

  const value = useMemo(
    () => ({
      volume,
      setVolume,
      sfxEnabled,
      setSfxEnabled,
    }),
    [volume, setVolume, sfxEnabled, setSfxEnabled]
  );

  return (
    <BackgroundMusicContext.Provider value={value}>
      {children}
    </BackgroundMusicContext.Provider>
  );
}

export function useBackgroundMusic(): BackgroundMusicContextValue {
  const context = useContext(BackgroundMusicContext);

  if (!context) {
    throw new Error(
      "useBackgroundMusic must be used within a BackgroundMusicProvider"
    );
  }

  return context;
}
