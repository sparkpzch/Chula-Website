"use client";

import React, { useState, useRef } from "react";
import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";
import { VIDEOS } from "@/lib/video-config";

interface ClipTeacher8Props {
  onComplete?: () => void;
}

const ClipTeacher8: React.FC<ClipTeacher8Props> = ({ onComplete }) => {
  // ...same as ClipTeacher1, but with different video src...
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showNext, setShowNext] = useState(false);
  const { isPortrait } = useOrientation();
  const videoRef = useRef<HTMLVideoElement>(null!);

  const handleSkip = () => {
    if (onComplete) onComplete();
  };
  const handleVideoEnd = () => {
    setShowNext(true);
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
      if (videoRef.current.currentTime >= 30) {
        setShowNext(true);
      }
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
          preload="metadata"
          ref={videoRef}
          className="absolute top-0 left-0 w-full h-full object-cover"
          autoPlay
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
        >
          <source src={VIDEOS.game2.teacher8} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <VideoControls
          currentTime={currentTime}
          duration={duration}
          isMuted={isMuted}
          volume={volume}
          showVolumeSlider={showVolumeSlider}
          isPlaying={isPlaying}
          videoRef={videoRef}
          onTogglePlayPause={togglePlayPause}
          onToggleMute={toggleMute}
          onVolumeChange={handleVolumeChange}
          onVolumeSliderShow={setShowVolumeSlider}
        />
        {showNext && (
          <button
            onClick={handleSkip}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
          >
            Next
          </button>
        )}
      </div>
    </>
  );
};

export default ClipTeacher8;
