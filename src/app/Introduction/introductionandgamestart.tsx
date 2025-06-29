"use client";

import React, { useState, useRef } from "react";
import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import Question from "../components/question";
import Feedback1_1 from "../quiz/feedback1_1";
import Feedback1_2 from "../quiz/feedback1_2";
import ClipGame1_2 from "../quiz/clipgame1_2";
import { useOrientation } from "../hooks/useOrientation";
import { useAppSelector } from "../store/hooks";

// Define flow states for better flow management
type FlowState =
  | "intro"
  | "question"
  | "feedback1_1"
  | "feedback1_2"
  | "clipgame"
  | "completed";

const IntroductionAndGameStart: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  // Flow management using state machine
  const [flowState, setFlowState] = useState<FlowState>("intro");
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const totalQuestions = 10;
  const [isSavingScore, setIsSavingScore] = useState(false);

  const { isPortrait } = useOrientation();
  const { email } = useAppSelector((state) => state.user);
  const videoRef = useRef<HTMLVideoElement>(null!);
  const progressBarRef = useRef<HTMLDivElement>(null!);

  const handleStart = () => {
    console.log("Start button clicked");
    setFlowState("question");
  };

  const handleNextQuestion = (
    selectedAnswer: string,
    score: number,
    isCorrect: boolean,
    isFirstTry: boolean
  ) => {
    console.log(
      "Answer selected:",
      selectedAnswer,
      "Score:",
      score,
      "Correct:",
      isCorrect,
      "First try:",
      isFirstTry
    );

    if (isCorrect) {
      // Show feedback1_1 for the first question, feedback1_2 for others
      if (currentQuestion === 1) {
        setFlowState("feedback1_1");
      } else {
        setFlowState("feedback1_2");
      }
    }
    // If incorrect, stay on question (handled by question component)
  };

  const handleFeedback1_1Complete = () => {
    setFlowState("clipgame");
  };

  const handleFeedback1_2Complete = () => {
    setFlowState("clipgame");
  };

  const handleClipGameComplete = async () => {
    // After clipgame, go to next question or complete
    if (currentQuestion < totalQuestions) {
      setCurrentQuestion(currentQuestion + 1);
      setFlowState("question");
    } else {
      await saveScoreToDatabase();
      setFlowState("completed");
    }
  };

  const saveScoreToDatabase = async () => {
    if (!email) {
      console.error("No email found in user state");
      return;
    }

    setIsSavingScore(true);
    try {
      const finalScore = localStorage.getItem("userScore") || "0";

      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          score: parseInt(finalScore),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log("Score saved successfully:", data);
      } else {
        console.error("Failed to save score:", data.error);
      }
    } catch (error) {
      console.error("Error saving score to database:", error);
    } finally {
      setIsSavingScore(false);
    }
  };

  // Video control functions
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

  // Render based on flow state
  switch (flowState) {
    case "question":
      return (
        <Question
          questionNumber={currentQuestion}
          totalQuestions={totalQuestions}
          onNext={handleNextQuestion}
        />
      );
    case "feedback1_1":
      return (
        <Feedback1_1
          onComplete={handleFeedback1_1Complete}
          onNavigateToClipGame1_2={handleFeedback1_1Complete}
        />
      );
    case "feedback1_2":
      return (
        <Feedback1_2
          onComplete={handleFeedback1_2Complete}
          onNavigateToClipGame1_2={handleFeedback1_2Complete}
        />
      );
    case "clipgame":
      return (
        <ClipGame1_2
          onComplete={handleClipGameComplete}
          onNavigateToNextQuestion={handleClipGameComplete}
          onNavigateToQuestion={handleClipGameComplete}
        />
      );
    case "completed":
      return (
        <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Quiz Completed!</h1>
            <p className="text-xl">
              Congratulations! You have completed all {totalQuestions}{" "}
              questions.
            </p>
            <p className="text-lg mt-4">
              Final Score: {localStorage.getItem("userScore") || "0"}
            </p>
            {isSavingScore && (
              <div className="mt-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                <p className="mt-2">Saving your score...</p>
              </div>
            )}
            {!isSavingScore && (
              <button
                onClick={() => window.location.reload()}
                className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Play Again
              </button>
            )}
          </div>
        </div>
      );
    case "intro":
    default:
      return (
        <>
          <PortraitWarningOverlay
            isVisible={isPortrait}
            animationType="rotate"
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
              muted
              loop
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
            >
              <source
                src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044821/Introduction_Game_dlg95a.mp4"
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
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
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

            {/* Start Button */}
            <button
              onClick={handleStart}
              className="absolute bottom-8 right-8 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 z-10 shadow-lg"
            >
              Start
            </button>
          </div>
        </>
      );
  }
};

export default IntroductionAndGameStart;
