/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";

interface VideoControlsProps {
  currentTime: number;
  duration: number;
  isMuted: boolean;
  volume: number;
  showVolumeSlider: boolean;
  isDragging: boolean;
  isPlaying: boolean;
  progressBarRef: React.RefObject<HTMLDivElement>;
  videoRef: React.RefObject<HTMLVideoElement>; // Add videoRef for fullscreen
  choiceLabel?: string; // Optional choice label to display instead of timestamp
  onProgressBarClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  onProgressMouseDown: () => void;
  onProgressMouseUp: () => void;
  onProgressMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
  onVolumeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onVolumeSliderShow: (show: boolean) => void;
}

const VideoControls: React.FC<VideoControlsProps> = ({
  currentTime,
  duration,
  isMuted,
  volume,
  showVolumeSlider,
  isPlaying,
  progressBarRef,
  videoRef,
  choiceLabel,
  onProgressBarClick,
  onProgressMouseDown,
  onProgressMouseUp,
  onProgressMouseMove,
  onTogglePlayPause,
  onToggleMute,
  onVolumeChange,
  onVolumeSliderShow,
}) => {
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  // Check if fullscreen is supported
  const isFullscreenSupported = () => {
    // For mobile devices, we should always show the fullscreen button
    // as they support video fullscreen even if document fullscreen isn't available
    if (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      )
    ) {
      return true;
    }

    return !!(
      document.fullscreenEnabled ||
      (document as any).webkitFullscreenEnabled ||
      (document as any).mozFullScreenEnabled ||
      (document as any).msFullscreenEnabled
    );
  };

  // Handle fullscreen toggle
  const toggleFullscreen = async () => {
    if (!videoRef.current) return;

    try {
      // For iOS Safari, use webkitEnterFullscreen directly on video element
      if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        if (!isFullscreen && (videoRef.current as any).webkitEnterFullscreen) {
          // iOS Safari video fullscreen
          (videoRef.current as any).webkitEnterFullscreen();
          return;
        }
        // iOS doesn't have a programmatic way to exit fullscreen
        return;
      }

      if (!isFullscreen) {
        // Enter fullscreen - try different methods
        if (videoRef.current.requestFullscreen) {
          await videoRef.current.requestFullscreen();
        } else if ((videoRef.current as any).webkitRequestFullscreen) {
          // Safari desktop
          await (videoRef.current as any).webkitRequestFullscreen();
        } else if ((videoRef.current as any).webkitEnterFullscreen) {
          // Mobile Safari video fullscreen
          (videoRef.current as any).webkitEnterFullscreen();
        } else if ((videoRef.current as any).mozRequestFullScreen) {
          // Firefox
          await (videoRef.current as any).mozRequestFullScreen();
        } else if ((videoRef.current as any).msRequestFullscreen) {
          // IE/Edge
          await (videoRef.current as any).msRequestFullscreen();
        }
      } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        } else if ((document as any).webkitCancelFullScreen) {
          (document as any).webkitCancelFullScreen();
        } else if ((document as any).mozCancelFullScreen) {
          (document as any).mozCancelFullScreen();
        } else if ((document as any).msExitFullscreen) {
          (document as any).msExitFullscreen();
        }
      }
    } catch (error) {
      console.warn("Fullscreen operation failed:", error);

      // Fallback for iOS Safari - try webkitEnterFullscreen
      if (/iPhone|iPad|iPod/i.test(navigator.userAgent) && videoRef.current) {
        try {
          (videoRef.current as any).webkitEnterFullscreen();
        } catch (fallbackError) {
          console.warn("Fallback fullscreen failed:", fallbackError);
        }
      }
    }
  };

  // Listen for fullscreen changes
  React.useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement ||
        (videoRef.current &&
          (videoRef.current as any).webkitDisplayingFullscreen)
      );
      setIsFullscreen(isCurrentlyFullscreen);
    };

    const handleWebkitBeginFullscreen = () => {
      setIsFullscreen(true);
    };

    const handleWebkitEndFullscreen = () => {
      setIsFullscreen(false);
    };

    // Add event listeners for different browsers
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    // iOS Safari specific events with separate handlers
    if (videoRef.current) {
      const video = videoRef.current;
      video.addEventListener(
        "webkitbeginfullscreen",
        handleWebkitBeginFullscreen
      );
      video.addEventListener("webkitendfullscreen", handleWebkitEndFullscreen);
    }

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );

      // Cleanup iOS Safari events
      if (videoRef.current) {
        const video = videoRef.current;
        video.removeEventListener(
          "webkitbeginfullscreen",
          handleWebkitBeginFullscreen
        );
        video.removeEventListener(
          "webkitendfullscreen",
          handleWebkitEndFullscreen
        );
      }
    };
  }, [videoRef]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const getVolumeIcon = () => {
    if (isMuted || volume === 0)
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 56 56"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            fill="currentColor"
            d="M40 49.504c1.594 0 2.742-1.172 2.742-2.742V9.379c0-1.57-1.148-2.883-2.789-2.883c-1.148 0-1.898.563-3.164 1.688l-11.016 9.773c-.14.14-.351.211-.585.211h-6.961c-3.329 0-4.97 1.664-4.97 5.203V32.7c0 3.54 1.641 5.203 4.97 5.203h6.96c.235 0 .446.07.586.211l11.016 9.868c1.148 1.03 2.063 1.523 3.211 1.523m-1.36-4.945c-.117 0-.257-.07-.398-.211L27.86 34.996c-.562-.516-1.03-.633-1.664-.633h-7.804c-.914 0-1.36-.422-1.36-1.36v-9.937c0-.914.446-1.359 1.36-1.359h7.804c.633 0 1.078-.094 1.664-.633l10.383-9.422c.117-.093.258-.187.399-.187c.21 0 .328.14.328.328v32.414c0 .211-.117.352-.328.352"
          />
        </svg>
      );

    if (volume < 0.5)
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 56 56"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            fill="currentColor"
            d="M39.73 49.504c1.594 0 2.743-1.172 2.743-2.742V9.379c0-1.57-1.149-2.883-2.79-2.883c-1.148 0-1.921.516-3.163 1.688l-10.336 9.773a.92.92 0 0 1-.61.211h-6.96c-3.305 0-5.087 1.805-5.087 5.32v9.094c0 3.516 1.782 5.32 5.086 5.32h6.961c.235 0 .445.07.61.211l10.336 9.868c1.124 1.054 2.062 1.523 3.21 1.523"
          />
        </svg>
      );
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 56 56"
        xmlns="http://www.w3.org/2000/svg"
        className="text-white"
      >
        <path
          fill="currentColor"
          d="M39.73 49.504c1.594 0 2.743-1.172 2.743-2.742V9.379c0-1.57-1.149-2.883-2.79-2.883c-1.148 0-1.921.516-3.163 1.688l-10.336 9.773a.92.92 0 0 1-.61.211h-6.96c-3.305 0-5.087 1.805-5.087 5.32v9.094c0 3.516 1.782 5.32 5.086 5.32h6.961c.235 0 .445.07.61.211l10.336 9.868c1.124 1.054 2.062 1.523 3.21 1.523"
        />
      </svg>
    );
  };

  const getFullscreenIcon = () => {
    if (isFullscreen) {
      // Exit fullscreen icon
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            fill="currentColor"
            d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"
          />
        </svg>
      );
    } else {
      // Enter fullscreen icon
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            fill="currentColor"
            d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"
          />
        </svg>
      );
    }
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      <div className="absolute bottom-20 left-8 right-8 z-10">
        {/* Progress Bar */}
        <div
          ref={progressBarRef}
          className="w-full bg-gray-800 bg-opacity-10 rounded-full h-2 mb-4 cursor-pointer relative"
          onClick={onProgressBarClick}
          onMouseDown={onProgressMouseDown}
          onMouseUp={onProgressMouseUp}
          onMouseMove={onProgressMouseMove}
          onMouseLeave={onProgressMouseUp}
        >
          <div
            className="bg-red-600 h-2 rounded-full transition-all duration-100 relative"
            style={{ width: `${progressPercentage}%` }}
          >
            {/* Progress handle */}
            <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-600 rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-pointer"></div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center text-white text-sm">
          <div className="flex items-center space-x-4">
            {/* Play/Pause Button */}
            <button
              onClick={onTogglePlayPause}
              className="text-white hover:opacity-70 transition-opacity duration-300 bg-gray-800 bg-opacity-10 px-3 py-2 rounded-lg"
            >
              {isPlaying ? (
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path fill="currentColor" d="M14 19V5h4v14zm-8 0V5h4v14z" />
                </svg>
              ) : (
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path fill="currentColor" d="M8 5.14v14l11-7z" />
                </svg>
              )}
            </button>

            <span className="text-white bg-gray-800 bg-opacity-10 px-2 py-1 rounded">
              {choiceLabel ||
                `${formatTime(currentTime)} / ${formatTime(duration)}`}
            </span>
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-2">
            {/* Volume Controls */}
            <div
              className="flex items-center space-x-2 relative"
              onMouseEnter={() => onVolumeSliderShow(true)}
              onMouseLeave={() => onVolumeSliderShow(false)}
            >
              {/* Volume Slider */}
              {showVolumeSlider && (
                <div className="bg-gray-800 bg-opacity-10 px-3 py-2 rounded-lg">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={onVolumeChange}
                    className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #fff 0%, #fff ${volume *
                        100}%, #666 ${volume * 100}%, #666 100%)`,
                    }}
                  />
                </div>
              )}

              {/* Sound Toggle Button */}
              <button
                onClick={onToggleMute}
                className="text-white transition-opacity duration-300 bg-gray-800 bg-opacity-10 px-3 py-2 rounded-lg"
              >
                {getVolumeIcon()}
              </button>
            </div>

            {/* Fullscreen Button */}
            {isFullscreenSupported() && (
              <button
                onClick={toggleFullscreen}
                className="text-white hover:opacity-70 transition-opacity duration-300 bg-gray-800 bg-opacity-10 px-3 py-2 rounded-lg"
                title={
                  /iPhone|iPad|iPod/i.test(navigator.userAgent)
                    ? "Enter fullscreen"
                    : isFullscreen
                    ? "Exit fullscreen"
                    : "Enter fullscreen"
                }
              >
                {/iPhone|iPad|iPod/i.test(navigator.userAgent) ? (
                  // Always show enter fullscreen icon for iOS since exit is automatic
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-white"
                  >
                    <path
                      fill="currentColor"
                      d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"
                    />
                  </svg>
                ) : (
                  getFullscreenIcon()
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Custom styles for range slider */}
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #fff;
          cursor: pointer;
          border: 2px solid #000;
        }

        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #fff;
          cursor: pointer;
          border: 2px solid #000;
        }
      `}</style>
    </>
  );
};

export default VideoControls;
