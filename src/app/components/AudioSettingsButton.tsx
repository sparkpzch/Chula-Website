"use client";

import { Settings } from "lucide-react";
import {
  ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useBackgroundMusic } from "./BackgroundMusicContext";

const panelBaseClasses =
  "fixed top-16 left-4 z-[60] max-w-xs rounded-2xl border border-[#e5dad6] bg-white/95 p-4 shadow-lg backdrop-blur";

const buttonClasses =
  "fixed top-4 left-4 z-[70] inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/70 text-[#1F6761] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6761]";

const sliderClasses =
  "w-full accent-[#1F6761] disabled:opacity-40 disabled:cursor-not-allowed";

const labelClasses = "text-sm font-semibold text-[#1F6761]";

const checkboxClasses =
  "h-4 w-4 rounded border border-[#1F6761] text-[#1F6761] focus:ring-[#1F6761]";

const AudioSettingsButton = () => {
  const {
    volume,
    setVolume,
    sfxVolume,
    setSfxVolume,
    sfxEnabled,
    setSfxEnabled,
  } = useBackgroundMusic();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const volumePercent = useMemo(() => Math.round(volume * 100), [volume]);
  const sfxVolumePercent = useMemo(() => Math.round(sfxVolume * 100), [
    sfxVolume,
  ]);

  const handleToggle = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setSfxEnabled(event.target.checked);
    },
    [setSfxEnabled]
  );

  const handleSlider = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setVolume(Number(event.target.value) / 100);
    },
    [setVolume]
  );

  const handleSfxSlider = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setSfxVolume(Number(event.target.value) / 100);
    },
    [setSfxVolume]
  );

  const closePanel = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!panelRef.current) {
        return;
      }

      if (
        event.target instanceof Node &&
        panelRef.current.contains(event.target)
      ) {
        return;
      }

      setOpen(false);
    };

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeydown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeydown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="ตั้งค่าระดับเสียง"
        className={buttonClasses}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Settings size={20} strokeWidth={2.5} />
      </button>

      {open ? (
        <div ref={panelRef} className={panelBaseClasses}>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="sfx-toggle" className={labelClasses}>
              เปิดเสียงประกอบ
            </label>
            <input
              id="sfx-toggle"
              type="checkbox"
              className={checkboxClasses}
              checked={sfxEnabled}
              onChange={handleToggle}
            />
          </div>

          <div className="mt-4 space-y-2">
            <label htmlFor="volume-slider" className={labelClasses}>
              ระดับเสียงพื้นหลัง
            </label>
            <input
              id="volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volumePercent}
              onChange={handleSlider}
              disabled={!sfxEnabled}
              className={sliderClasses}
              aria-valuetext={`${volumePercent}%`}
            />
            <div className="flex items-center justify-between text-xs text-[#619b96]">
              <span>{volumePercent}%</span>
              {!sfxEnabled ? (
                <span>เปิดเสียงประกอบเพื่อปรับระดับเสียง</span>
              ) : (
                <span>เลื่อนเพื่อปรับความดังของเพลงพื้นหลัง</span>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <label htmlFor="sfx-volume-slider" className={labelClasses}>
              ระดับเสียงเอฟเฟกต์
            </label>
            <input
              id="sfx-volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={sfxVolumePercent}
              onChange={handleSfxSlider}
              disabled={!sfxEnabled}
              className={sliderClasses}
              aria-valuetext={`${sfxVolumePercent}%`}
            />
            <div className="flex items-center justify-between text-xs text-[#619b96]">
              <span>{sfxVolumePercent}%</span>
              {!sfxEnabled ? (
                <span>เปิดเสียงประกอบเพื่อปรับเอฟเฟกต์</span>
              ) : (
                <span>ใช้เมื่อเสียงคำตอบดังหรือเบาเกินไป</span>
              )}
            </div>
          </div>

          <button
            type="button"
            className="mt-4 w-full rounded-xl bg-[#1F6761] py-2 text-sm font-semibold text-white shadow hover:bg-[#15514d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6761]"
            onClick={closePanel}
          >
            ปิดหน้าต่าง
          </button>
        </div>
      ) : null}
    </>
  );
};

export default AudioSettingsButton;
