"use client";

import React, { useState, useRef } from "react";
import VideoGridPage from "./answer2_1videos";
import FBGame2_1_V2 from "./fbgame2_1_v2";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";
import VideoControls from "../components/VideoControls";

interface Question2_1Props {
  onComplete?: () => void;
  onNavigateToNextQuestion?: () => void;
  onNavigateToQuestion?: () => void;
}

type ViewState = "question" | "answer" | "feedback";

const Question2_1: React.FC<Question2_1Props> = ({
  onComplete,
  onNavigateToNextQuestion,
  onNavigateToQuestion,
}) => {
  const { isPortrait } = useOrientation();
  const [view, setView] = useState<ViewState>("question");
  const [canScore, setCanScore] = useState(true);

  // Video control states
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null!);
  const progressBarRef = useRef<HTMLDivElement>(null!);

  // When user skips the question video, show answer grid
  const handleSkip = () => {
    setView("answer");
  };

  // When question video ends, go to next question (if needed)
  const handleVideoEnd = () => {
    if (onNavigateToQuestion) {
      onNavigateToQuestion();
    } else if (onNavigateToNextQuestion) {
      onNavigateToNextQuestion();
    } else if (onComplete) {
      onComplete();
    }
  };

  // Video control handlers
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

  // When user chooses a video in answer grid
  const handleVideoChoice = (videoIndex: number) => {
    if (videoIndex === 1) {
      setView("feedback");
    }
  };

  // After feedback, return to answer grid, but do not allow scoring again
  const handleFeedbackSkip = () => {
    setCanScore(false);
    setView("answer");
  };

  // Render logic
  if (view === "answer") {
    return (
      <VideoGridPage onVideoChoice={handleVideoChoice} canScore={canScore} />
    );
  }
  if (view === "feedback") {
    return <FBGame2_1_V2 onSkip={handleFeedbackSkip} />;
  }

  // Default: show question video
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
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
          muted={isMuted}
        >
          <source
            src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044879/Question_2.1_mmdxv0.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>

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

export default Question2_1;
