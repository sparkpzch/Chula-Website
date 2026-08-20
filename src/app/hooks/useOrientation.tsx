"use client";

import { useState, useEffect } from "react";

interface UseOrientationOptions {
  lockToLandscape?: boolean;
  mobileBreakpoint?: number;
}

export const useOrientation = (options: UseOrientationOptions = {}) => {
  const { lockToLandscape = true, mobileBreakpoint = 768 } = options;
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const isMobile = window.innerWidth <= mobileBreakpoint;
      const isCurrentlyPortrait = window.innerHeight > window.innerWidth;
      setIsPortrait(isMobile && isCurrentlyPortrait);
    };

    const lockOrientation = async () => {
      if (!lockToLandscape) return;

      try {
        // Screen Orientation API lock() is experimental — not in all TS lib types
        const orientation = screen.orientation as unknown as {
          lock?: (mode: string) => Promise<void>;
        };
        if (orientation?.lock) {
          await orientation.lock("landscape");
        }
      } catch (error) {
        console.warn("Orientation lock not supported or failed:", error);
      }
    };

    // Initial check
    checkOrientation();
    lockOrientation();

    // Listen for orientation changes
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);

    return () => {
      try {
        const orientation = screen.orientation as unknown as {
          unlock?: () => void;
        };
        if (orientation?.unlock && lockToLandscape) {
          orientation.unlock();
        }
      } catch (error) {
        console.warn("Orientation unlock failed:", error);
      }

      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, [lockToLandscape, mobileBreakpoint]);

  return { isPortrait };
};
