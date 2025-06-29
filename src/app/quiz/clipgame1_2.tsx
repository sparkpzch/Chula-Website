"use client";

import React, { useState, useRef } from "react";
import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";

interface ClipGame1_2Props {
  onComplete?: () => void;
  onNavigateToNextQuestion?: () => void;
  onNavigateToQuestion?: () => void;
}

const ClipGame1_2: React.FC<ClipGame1_2Props> = ({
  onComplete,
  onNavigateToNextQuestion,
  onNavigateToQuestion,
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false); // Changed from true to false
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const { isPortrait } = useOrientation();
  const videoRef = useRef<HTMLVideoElement>(null!);
  const progressBarRef = useRef<HTMLDivElement>(null!);

  const handleSkip = () => {
    // Navigate to question when skipped
    if (onNavigateToQuestion) {
      onNavigateToQuestion();
    } else if (onNavigateToNextQuestion) {
      onNavigateToNextQuestion();
    } else if (onComplete) {
      onComplete();
    }
  };

  const handleVideoEnd = () => {
    // Navigate to question when video ends
    if (onNavigateToQuestion) {
      onNavigateToQuestion();
    } else if (onNavigateToNextQuestion) {
      onNavigateToNextQuestion();
    } else if (onComplete) {
      onComplete();
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && !isDragging) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      // Ensure video is not muted when loaded
      videoRef.current.muted = false;
      videoRef.current.volume = volume;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      if (newVolume === 0) {
        setIsMuted(true);
        videoRef.current.muted = true;
      } else if (isMuted) {
        setIsMuted(false);
        videoRef.current.muted = false;
      }
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressBarRef.current && videoRef.current) {
      const rect = progressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newTime = (clickX / width) * duration;

      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleProgressMouseDown = () => {
    setIsDragging(true);
  };

  const handleProgressMouseUp = () => {
    setIsDragging(false);
  };

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging && progressBarRef.current && videoRef.current) {
      const rect = progressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newTime = Math.max(
        0,
        Math.min(duration, (clickX / width) * duration)
      );

      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  return (
    <>
      <PortraitWarningOverlay
        isVisible={isPortrait}
        animationType="pulse"
        title="Please rotate your device"
        message="This content is optimized for landscape mode"
        icon="📱"
      />

      <div
        className={`relative w-full h-screen overflow-hidden ${
          isPortrait ? "hidden-content" : ""
        }`}
      >
        <style jsx>{`
          .hidden-content {
            display: none;
          }

          /* Force landscape on mobile devices */
          @media screen and (max-width: 768px) {
            body {
              overflow: hidden;
            }
          }

          /* Ensure proper display in landscape */
          @media screen and (max-width: 768px) and (orientation: landscape) {
            .relative {
              width: 100vw;
              height: 100vh;
            }
          }
        `}</style>

        {/* Background Video */}
        <video
          ref={videoRef}
          className="absolute top-0 left-0 w-full h-full object-cover"
          autoPlay
          playsInline
          // Remove muted attribute to allow sound
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
        >
          <source
            src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044812/Clip_game_1.2_ahihd0.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>

        {/* Play/Pause Button in Center */}
        <button
          onClick={togglePlayPause}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-60 text-white p-4 rounded-full hover:bg-opacity-80 transition-all duration-300 z-20"
        >
          {isPlaying ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* Video Controls Component */}
        <VideoControls
          currentTime={currentTime}
          duration={duration}
          isMuted={isMuted}
          volume={volume}
          showVolumeSlider={showVolumeSlider}
          isDragging={isDragging}
          isPlaying={isPlaying}
          progressBarRef={progressBarRef}
          videoRef={videoRef}
          onProgressBarClick={handleProgressBarClick}
          onProgressMouseDown={handleProgressMouseDown}
          onProgressMouseUp={handleProgressMouseUp}
          onProgressMouseMove={handleProgressMouseMove}
          onTogglePlayPause={togglePlayPause}
          onToggleMute={toggleMute}
          onVolumeChange={handleVolumeChange}
          onVolumeSliderShow={setShowVolumeSlider}
        />

        {/* Skip Button */}
        <button
          onClick={handleSkip}
          className="absolute bottom-8 right-8 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
        >
          Skip
        </button>
      </div>
    </>
  );
};

export default ClipGame1_2;
