"use client";

import React, { useState, useRef } from "react";
import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";

interface ClipTeacher7Props {
  onComplete?: () => void;
}

const ClipTeacher7: React.FC<ClipTeacher7Props> = ({ onComplete }) => {
  // ...same as ClipTeacher1, but with different video src...
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const { isPortrait } = useOrientation();
  const videoRef = useRef<HTMLVideoElement>(null!);
  const progressBarRef = useRef<HTMLDivElement>(null!);

  const handleSkip = () => {
    if (onComplete) onComplete();
  };
  const handleVideoEnd = () => {
    if (onComplete) onComplete();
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
        <video
          ref={videoRef}
          className="absolute top-0 left-0 w-full h-full object-cover"
          autoPlay
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
        >
          <source
            src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751045174/Teacher_7_spxgeh.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>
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

export default ClipTeacher7;
