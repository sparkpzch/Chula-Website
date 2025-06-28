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
        // Check for Screen Orientation API
        if (screen.orientation?.lock) {
          await screen.orientation.lock("landscape");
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
        if (screen.orientation?.unlock && lockToLandscape) {
          screen.orientation.unlock();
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
