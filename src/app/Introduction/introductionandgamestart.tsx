/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import IntroductionToGame2 from "./introductiongame2";
import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import Question from "../components/question";
import QuestionVideo from "../components/questionvideo";
import { safeLocalStorage, safeSessionStorage } from "@/lib/storage";
import Feedback1_1 from "../quiz/feedback1_1";
import Feedback1_2 from "../quiz/feedback1_2";
import Feedback1_3 from "../quiz/feedback1_3";
import Feedback1_4 from "../quiz/feedback1_4";
import Feedback1_5 from "../quiz/feedback1_5";
import Feedback1_6 from "../quiz/feedback1_6";
import Feedback1_7 from "../quiz/feedback1_7";
import Feedback1_8 from "../quiz/feedback1_8";
import Feedback1_9 from "../quiz/feedback1_9";
import Feedback1_10 from "../quiz/feedback1_10";
import ClipGame1_2 from "../quiz/clipgame1_2";
import ClipGame1_6 from "../quiz/clipgame1_6";
import ClipGame1_8 from "../quiz/clipgame1_8";
import ClipGame1_9 from "../quiz/clipgame1_9";
import ClipGame1_10 from "../quiz/clipgame1_10";
import { useOrientation } from "../hooks/useOrientation";
import { useAppSelector } from "../store/hooks";
import { VIDEOS } from "@/lib/video-config";

// Define flow states for better flow management
type FlowState =
  | "intro"
  | "question"
  | "feedback1_1"
  | "feedback1_2"
  | "feedback1_3"
  | "feedback1_4"
  | "feedback1_5"
  | "feedback1_6"
  | "feedback1_7"
  | "feedback1_8"
  | "feedback1_9"
  | "feedback1_10"
  | "clipgame1_2"
  | "clipgame1_6"
  | "clipgame1_8"
  | "clipgame1_9"
  | "clipgame1_10"
  | "completed";

interface User {
  user_id: number;
  email: string;
  student_id: string;
  firstname: string;
  lastname: string;
  profile_pic_url: string | null;
  score: number;
}

// Persist how far the user got so a refresh resumes instead of restarting.
// Session-scoped: clears when the tab closes, same lifetime as the score.
const PROGRESS_KEY = "gameFlowProgress";

interface StoredProgress {
  flowState: FlowState;
  currentQuestion: number;
  showGame2: boolean;
}

const loadStoredProgress = (): StoredProgress | null => {
  const raw = safeSessionStorage.getItem(PROGRESS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredProgress;
  } catch {
    return null;
  }
};

const IntroductionAndGameStart: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const { firstName, lastName } = useAppSelector((state) => state.user);
  const [showGame2, setShowGame2] = useState(
    () => loadStoredProgress()?.showGame2 ?? false
  );
  const [showStart, setShowStart] = useState(false);

  // Flow management using state machine — resume from sessionStorage on refresh
  const [flowState, setFlowState] = useState<FlowState>(
    () => loadStoredProgress()?.flowState ?? "intro"
  );
  const [currentQuestion, setCurrentQuestion] = useState(
    () => loadStoredProgress()?.currentQuestion ?? 1
  );
  const totalQuestions = 10;

  // Add state for current user data
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const { isPortrait } = useOrientation();
  const { email } = useAppSelector((state) => state.user);
  const videoRef = useRef<HTMLVideoElement>(null!);
  const progressBarRef = useRef<HTMLDivElement>(null!);

  // Fetch current user data
  useEffect(() => {
    const fetchUsersData = async () => {
      try {
        const response = await fetch("/api/users");
        if (response.ok) {
          const users = await response.json();

          // Find current user by email
          if (email) {
            const user = users.find((u: User) => u.email === email);
            if (user) {
              setCurrentUser(user);
            }
          }
        } else {
          console.error("Failed to fetch users");
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsersData();
  }, [email]);

  // Persist flow position so a refresh resumes here instead of restarting
  useEffect(() => {
    safeSessionStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ flowState, currentQuestion, showGame2 })
    );
  }, [flowState, currentQuestion, showGame2]);

  // Warn before an accidental refresh/close while an exam is in progress
  useEffect(() => {
    const isMidExam = flowState !== "intro" && flowState !== "completed";
    if (!isMidExam) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [flowState]);

  const handleStart = () => {
    // Hide start and move to question state when user clicks Start
    setShowStart(false);
    setFlowState("question");
  };

  const handleVideoEnd = () => {
    // Reveal the Start button when the intro video finishes
    setShowStart(true);
  };

  const handleNextQuestion = (
    selectedAnswer: string,
    score: number,
    isCorrect: boolean,
    isFirstTry: boolean
  ) => {
    // For wrong answers, stay on the same question to allow retry
    if (!isCorrect) {
      // The Question component handles the feedback display and retry logic
      // We don't need to change the flow state here
      return;
    }

    // Flow logic for correct answers only
    switch (currentQuestion) {
      case 1:
        setFlowState("feedback1_1");
        break;
      case 2:
        setFlowState("feedback1_2");
        break;
      case 3:
        setFlowState("feedback1_3");
        break;
      case 4:
        setFlowState("feedback1_4");
        break;
      case 5:
        setFlowState("feedback1_5");
        break;
      case 6:
        setFlowState("feedback1_6");
        break;
      case 7:
        setFlowState("feedback1_7");
        break;
      case 8:
        setFlowState("feedback1_8");
        break;
      case 9:
        setFlowState("feedback1_9");
        break;
      case 10:
        setFlowState("feedback1_10");
        break;
      default:
        setFlowState("completed");
    }
  };

  // Feedback completion handlers - Skip clipgames and go directly to next question
  const handleFeedback1_1Complete = () => {
    setCurrentQuestion(2);
    setFlowState("question");
  };
  const handleFeedback1_2Complete = () => {
    setCurrentQuestion(3);
    setFlowState("question");
  };
  const handleFeedback1_3Complete = () => {
    setCurrentQuestion(4);
    setFlowState("question");
  };
  const handleFeedback1_4Complete = () => {
    setCurrentQuestion(5);
    setFlowState("question");
  };
  const handleFeedback1_5Complete = () => {
    setCurrentQuestion(6);
    setFlowState("question");
  };
  const handleFeedback1_6Complete = () => {
    setCurrentQuestion(7);
    setFlowState("question");
  };
  const handleFeedback1_7Complete = () => {
    setCurrentQuestion(8);
    setFlowState("question");
  };
  const handleFeedback1_8Complete = () => {
    setCurrentQuestion(9);
    setFlowState("question");
  };
  const handleFeedback1_9Complete = () => {
    setCurrentQuestion(10);
    setFlowState("question");
  };
  const handleFeedback1_10Complete = () => {
    saveScoreToDatabase();
    setFlowState("completed");
  };

  // These handlers are kept for compatibility but won't be used in the main flow
  const handleClipGame1_2Complete = () => {
    setCurrentQuestion(2);
    setFlowState("question");
  };
  const handleClipGame1_6Complete = () => {
    setCurrentQuestion(6);
    setFlowState("question");
  };
  const handleClipGame1_8Complete = () => {
    setCurrentQuestion(8);
    setFlowState("question");
  };
  const handleClipGame1_9Complete = () => {
    setCurrentQuestion(9);
    setFlowState("question");
  };
  const handleClipGame1_10Complete = async () => {
    setCurrentQuestion(10);
    setFlowState("question");
  };

  const saveScoreToDatabase = async () => {
    if (!email) {
      console.error("No email found in user state");
      return;
    }

    try {
      const finalScore = safeLocalStorage.getItem("userScore") || "0";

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

        // Refresh user data after saving score
        const usersResponse = await fetch("/api/users");
        if (usersResponse.ok) {
          const users = await usersResponse.json();

          // Update current user data
          if (email) {
            const updatedUser = users.find((u: User) => u.email === email);
            if (updatedUser) {
              setCurrentUser(updatedUser);
            }
          }
        }
      } else {
        console.error("Failed to save score:", data.error);
      }
    } catch (error) {
      console.error("Error saving score to database:", error);
    }
  };

  const handlePlayAgain = () => {
    // Reset all game state
    setFlowState("intro");
    setCurrentQuestion(1);
    setShowGame2(false);

    // Clear localStorage score
    safeLocalStorage.removeItem("userScore");
    safeSessionStorage.removeItem(PROGRESS_KEY);
    safeSessionStorage.removeItem("gameSessionStarted");
    safeSessionStorage.removeItem("failedQuestions");

    // Reset video state
    setCurrentTime(0);
    setIsPlaying(true);

    // Refresh user data
    const fetchUsersData = async () => {
      try {
        const response = await fetch("/api/users");
        if (response.ok) {
          const users = await response.json();

          if (email) {
            const user = users.find((u: User) => u.email === email);
            if (user) {
              setCurrentUser(user);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsersData();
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
      // Use QuestionVideo component for questions 2, 6, 8, 9, 10
      if ([2, 6, 8, 9, 10].includes(currentQuestion)) {
        return (
          <QuestionVideo
            questionNumber={currentQuestion}
            totalQuestions={totalQuestions}
            onNext={(selectedAnswer, score, isCorrect, isFirstTry) =>
              handleNextQuestion(selectedAnswer, score, isCorrect, isFirstTry)
            }
          />
        );
      }

      // Use regular Question component for other questions
      return (
        <Question
          questionNumber={currentQuestion}
          totalQuestions={totalQuestions}
          onNext={(selectedAnswer, score, isCorrect, isFirstTry) =>
            handleNextQuestion(selectedAnswer, score, isCorrect, isFirstTry)
          }
        />
      );
    case "feedback1_1":
      return (
        <Feedback1_1
          onComplete={handleFeedback1_1Complete}
          onNavigateToClipGame1_2={handleFeedback1_1Complete}
        />
      );
    case "clipgame1_2":
      return (
        <ClipGame1_2
          onComplete={handleClipGame1_2Complete}
          onNavigateToNextQuestion={handleClipGame1_2Complete}
          onNavigateToQuestion={handleClipGame1_2Complete}
        />
      );
    case "feedback1_2":
      return (
        <Feedback1_2
          onComplete={handleFeedback1_2Complete}
          onNavigateToClipGame1_2={handleFeedback1_2Complete}
        />
      );
    case "feedback1_3":
      return (
        <Feedback1_3
          onComplete={handleFeedback1_3Complete}
          onNavigateToClipGame1_3={handleFeedback1_3Complete}
        />
      );
    case "feedback1_4":
      return (
        <Feedback1_4
          onComplete={handleFeedback1_4Complete}
          onNavigateToClipGame1_4={handleFeedback1_4Complete}
        />
      );
    case "feedback1_5":
      return (
        <Feedback1_5
          onComplete={handleFeedback1_5Complete}
          onNavigateToClipGame1_5={handleFeedback1_5Complete}
        />
      );
    case "clipgame1_6":
      return (
        <ClipGame1_6
          onComplete={handleClipGame1_6Complete}
          onNavigateToNextQuestion={handleClipGame1_6Complete}
          onNavigateToQuestion={handleClipGame1_6Complete}
        />
      );
    case "feedback1_6":
      return (
        <Feedback1_6
          onComplete={handleFeedback1_6Complete}
          onNavigateToClipGame1_6={handleFeedback1_6Complete}
        />
      );
    case "feedback1_7":
      return (
        <Feedback1_7
          onComplete={handleFeedback1_7Complete}
          onNavigateToClipGame1_7={handleFeedback1_7Complete}
        />
      );
    case "clipgame1_8":
      return (
        <ClipGame1_8
          onComplete={handleClipGame1_8Complete}
          onNavigateToNextQuestion={handleClipGame1_8Complete}
          onNavigateToQuestion={handleClipGame1_8Complete}
        />
      );
    case "feedback1_8":
      return (
        <Feedback1_8
          onComplete={handleFeedback1_8Complete}
          onNavigateToClipGame1_8={handleFeedback1_8Complete}
        />
      );
    case "clipgame1_9":
      return (
        <ClipGame1_9
          onComplete={handleClipGame1_9Complete}
          onNavigateToNextQuestion={handleClipGame1_9Complete}
          onNavigateToQuestion={handleClipGame1_9Complete}
        />
      );
    case "feedback1_9":
      return (
        <Feedback1_9
          onComplete={handleFeedback1_9Complete}
          onNavigateToClipGame1_9={handleFeedback1_9Complete}
        />
      );
    case "clipgame1_10":
      return (
        <ClipGame1_10
          onComplete={handleClipGame1_10Complete}
          onNavigateToNextQuestion={handleClipGame1_10Complete}
          onNavigateToQuestion={handleClipGame1_10Complete}
        />
      );
    case "feedback1_10":
      return <Feedback1_10 onComplete={handleFeedback1_10Complete} />;
    case "completed": {
      // Get userScore from localStorage (safe for SSR)
      const userScore = parseInt(safeLocalStorage.getItem("userScore") || "0");
      const canPlayGame2 = userScore >= 10;
      if (showGame2) {
        return <IntroductionToGame2 />;
      }

      return (
        <div className="min-h-screen relative overflow-hidden">
          <style jsx>{`
            @keyframes float {
              0%,
              100% {
                transform: translateY(0px) rotate(0deg);
              }
              50% {
                transform: translateY(-10px) rotate(180deg);
              }
            }
            .floating-dot {
              animation: float 4s ease-in-out infinite;
            }
          `}</style>

          {/* Background with peach/pink gradient and dots pattern */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(circle at 20% 30%, rgba(255, 183, 151, 0.3) 0%, transparent 30%),
                radial-gradient(circle at 80% 70%, rgba(255, 200, 180, 0.3) 0%, transparent 30%),
                radial-gradient(circle at 40% 80%, rgba(255, 162, 124, 0.2) 0%, transparent 25%),
                linear-gradient(135deg, #ffcab0 0%, #ffeae6 50%, #ffd4c7 100%)
              `,
            }}
          >
            {/* Decorative dots pattern */}
            <div className="absolute inset-0 opacity-30">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-orange-400 rounded-full floating-dot"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 3}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
            {/* User Profile Section */}
            <div className="mb-8 text-center">
              {/* Profile Avatar */}
              <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-4 relative">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-teal-400 to-teal-600 p-1">
                  <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center">
                    {currentUser?.profile_pic_url ? (
                      <Image
                        src={currentUser.profile_pic_url}
                        alt="Profile"
                        fill
                        className="object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-teal-500 flex items-center justify-center">
                        <svg
                          className="w-12 h-12 md:w-16 md:h-16 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* User Name */}
              <h1 className="text-2xl md:text-3xl font-bold text-teal-700 mb-2 font-['Noto_Sans_Thai']">
                {currentUser
                  ? `${currentUser.firstname} ${currentUser.lastname}`
                  : `${firstName} ${lastName}`}
              </h1>

              {/* Score Display */}
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl px-6 py-3 mx-auto inline-block shadow-lg border border-teal-200">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-teal-600 font-medium font-['Noto_Sans_Thai']">
                    คะแนนที่ได้
                  </span>
                  <span className="text-2xl font-bold text-teal-700">
                    {userScore}
                  </span>
                </div>
              </div>

              {/* Congratulations Message */}
              <div className="mt-6 bg-white/60 backdrop-blur-sm rounded-xl px-6 py-4 mx-auto max-w-md shadow-lg">
                <p className="text-teal-700 font-medium font-['Noto_Sans_Thai']">
                  ขอแสดงความยินดี! คะแนนของคุณถูกบันทึกแล้ว
                </p>
              </div>
            </div>

            {/* Play Game 2 Button */}
            <div className="text-center space-y-4">
              <button
                onClick={() => {
                  if (canPlayGame2) setShowGame2(true);
                }}
                disabled={!canPlayGame2}
                className={`px-8 py-4 rounded-2xl shadow-lg transition-all duration-300 font-bold text-lg font-['Noto_Sans_Thai'] ${
                  canPlayGame2
                    ? "bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white transform hover:scale-105 shadow-orange-200"
                    : "bg-gray-400 cursor-not-allowed text-white"
                }`}
              >
                {canPlayGame2 ? "เล่นเกมต่อไป" : "เล่นเกมต่อไป"}
              </button>

              {/* Play Again Button */}
              <button
                onClick={handlePlayAgain}
                className="block mx-auto px-8 py-4 rounded-2xl shadow-lg transition-all duration-300 font-bold text-lg font-['Noto_Sans_Thai'] bg-gradient-to-r from-teal-400 to-teal-500 hover:from-teal-500 hover:to-teal-600 text-white transform hover:scale-105 shadow-teal-200"
              >
                เล่นใหม่อีกครั้ง
              </button>

              {!canPlayGame2 && (
                <div className="text-red-600 font-semibold mt-3 text-sm font-['Noto_Sans_Thai'] bg-white/70 backdrop-blur-sm rounded-lg px-4 py-2 mx-auto inline-block">
                  คุณต้องได้คะแนนอย่างน้อย 10 คะแนนเพื่อเล่นเกมถัดไป
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }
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
          preload="metadata"
              ref={videoRef}
              className="absolute top-0 left-0 w-full h-full object-cover"
              autoPlay
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={handleVideoEnd}
            >
              <source
                src={VIDEOS.game1.introductionGame}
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
              isPlaying={isPlaying}
              videoRef={videoRef}
              onTogglePlayPause={togglePlayPause}
              onToggleMute={toggleMute}
              onVolumeChange={handleVolumeChange}
              onVolumeSliderShow={setShowVolumeSlider}
            />

            {/* Start Button (shown after intro video ends) */}
            {showStart && (
              <button
                onClick={handleStart}
                className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105 z-10 shadow-lg"
              >
                Start
              </button>
            )}
          </div>
        </>
      );
  }
};

export default IntroductionAndGameStart;
