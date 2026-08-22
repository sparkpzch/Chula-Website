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
import { safeLocalStorage } from "@/lib/storage";

interface BackgroundMusicContextValue {
  volume: number;
  setVolume: (value: number) => void;
  sfxVolume: number;
  setSfxVolume: (value: number) => void;
  sfxEnabled: boolean;
  setSfxEnabled: (value: boolean) => void;
}

const BackgroundMusicContext = createContext<
  BackgroundMusicContextValue | undefined
>(undefined);

// Audio preferences persist across refresh/visits — keyed in localStorage
// (not sessionStorage) since they're a device preference, not exam progress.
const VOLUME_KEY = "bgmVolume";
const SFX_VOLUME_KEY = "sfxVolume";
const SFX_ENABLED_KEY = "sfxEnabled";

const loadStoredNumber = (key: string, fallback: number): number => {
  const raw = safeLocalStorage.getItem(key);
  const parsed = raw === null ? NaN : parseFloat(raw);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : fallback;
};

const loadStoredBoolean = (key: string, fallback: boolean): boolean => {
  const raw = safeLocalStorage.getItem(key);
  return raw === null ? fallback : raw === "true";
};

export function BackgroundMusicProvider({
  children,
}: PropsWithChildren): ReactElement {
  const [volume, setVolumeState] = useState(() =>
    loadStoredNumber(VOLUME_KEY, 0.25)
  );
  const [sfxVolume, setSfxVolumeState] = useState(() =>
    loadStoredNumber(SFX_VOLUME_KEY, 0.25)
  );
  const [sfxEnabled, setSfxEnabledState] = useState(() =>
    loadStoredBoolean(SFX_ENABLED_KEY, true)
  );

  const setVolume = useCallback((value: number) => {
    const clampedValue = Math.max(0, Math.min(1, value));
    setVolumeState(clampedValue);
    safeLocalStorage.setItem(VOLUME_KEY, clampedValue.toString());
  }, []);

  const setSfxVolume = useCallback((value: number) => {
    const clampedValue = Math.max(0, Math.min(1, value));
    setSfxVolumeState(clampedValue);
    safeLocalStorage.setItem(SFX_VOLUME_KEY, clampedValue.toString());
  }, []);

  const setSfxEnabled = useCallback((value: boolean) => {
    const boolValue = Boolean(value);
    setSfxEnabledState(boolValue);
    safeLocalStorage.setItem(SFX_ENABLED_KEY, boolValue.toString());
  }, []);

  const value = useMemo(
    () => ({
      volume,
      setVolume,
      sfxVolume,
      setSfxVolume,
      sfxEnabled,
      setSfxEnabled,
    }),
    [volume, setVolume, sfxVolume, setSfxVolume, sfxEnabled, setSfxEnabled]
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
