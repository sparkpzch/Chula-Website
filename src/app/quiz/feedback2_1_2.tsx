"use client";

import React, { useRef, useState } from "react";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";
import VideoControls from "../components/VideoControls";

interface Feedback2_1_2Props {
  onComplete?: () => void;
  onRetry?: () => void;
}

const Feedback2_1_2: React.FC<Feedback2_1_2Props> = ({
  onComplete,
  onRetry,
}) => {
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
    if (onRetry) {
      onRetry();
    } else if (onComplete) {
      onComplete();
    }
  };

  const handleVideoEnd = () => {
    if (onRetry) {
      onRetry();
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
          className="w-full h-full object-cover"
          src="https://stinsgprofile.s3.ap-southeast-1.amazonaws.com/Assets/Game2/FB+Game+2.1+(Answer+2).mp4"
          autoPlay
          playsInline
          muted={isMuted}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
        />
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
          Next
        </button>
      </div>
    </>
  );
};

export default Feedback2_1_2;
