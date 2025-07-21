/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import IntroductionToGame2 from "./introductiongame2";
import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import Question from "../components/question";
import Feedback1_1 from "../quiz/feedback1_1";
import Feedback1_2 from "../quiz/feedback1_2";
import Feedback1_3 from "../quiz/feedback1_3";
import Feedback1_4 from "../quiz/feedback1_4";
import Feedback1_5 from "../quiz/feedback1_5";
import Feedback1_6 from "../quiz/feedback1_6";
import Feedback1_7 from "../quiz/feedback1_7";
import Feedback1_8 from "../quiz/feedback1_8";
import Feedback1_9 from "../quiz/feedback1_9";
import ClipGame1_2 from "../quiz/clipgame1_2";
import ClipGame1_6 from "../quiz/clipgame1_6";
import ClipGame1_8 from "../quiz/clipgame1_8";
import ClipGame1_9 from "../quiz/clipgame1_9";
import ClipGame1_10 from "../quiz/clipgame1_10";
import { useOrientation } from "../hooks/useOrientation";
import { useAppSelector } from "../store/hooks";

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

const IntroductionAndGameStart: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const { firstName, lastName } = useAppSelector((state) => state.user);
  const [showGame2, setShowGame2] = useState(false);

  // Flow management using state machine
  const [flowState, setFlowState] = useState<FlowState>("intro");
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const totalQuestions = 10;
  // const [isSavingScore, setIsSavingScore] = useState(false); // No longer used

  // Add state for top users and current user data
  const [topUsers, setTopUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const { isPortrait } = useOrientation();
  const { email } = useAppSelector((state) => state.user);
  const videoRef = useRef<HTMLVideoElement>(null!);
  const progressBarRef = useRef<HTMLDivElement>(null!);

  // Fetch top users and current user data
  useEffect(() => {
    const fetchUsersData = async () => {
      try {
        const response = await fetch("/api/users");
        if (response.ok) {
          const users = await response.json();
          // Sort by score descending
          const sortedUsers = users
            .sort((a: User, b: User) => b.score - a.score)
            .slice(0, 10);
          setTopUsers(sortedUsers);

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
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsersData();
  }, [email]);

  const handleStart = () => {
    setFlowState("question");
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
        saveScoreToDatabase();
        setFlowState("completed");
        break;
      default:
        setFlowState("completed");
    }
  };

  // Feedback and clipgame completion handlers
  const handleFeedback1_1Complete = () => setFlowState("clipgame1_2");
  const handleClipGame1_2Complete = () => {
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
  const handleFeedback1_5Complete = () => setFlowState("clipgame1_6");
  const handleClipGame1_6Complete = () => {
    setCurrentQuestion(6);
    setFlowState("question");
  };
  const handleFeedback1_6Complete = () => {
    setCurrentQuestion(7);
    setFlowState("question");
  };
  const handleFeedback1_7Complete = () => setFlowState("clipgame1_8");
  const handleClipGame1_8Complete = () => {
    setCurrentQuestion(8);
    setFlowState("question");
  };
  const handleFeedback1_8Complete = () => setFlowState("clipgame1_9");
  const handleClipGame1_9Complete = () => {
    setCurrentQuestion(9);
    setFlowState("question");
  };
  const handleFeedback1_9Complete = () => setFlowState("clipgame1_10");
  const handleClipGame1_10Complete = async () => {
    setCurrentQuestion(10);
    setFlowState("question");
  };

  const saveScoreToDatabase = async () => {
    if (!email) {
      console.error("No email found in user state");
      return;
    }

    // setIsSavingScore(true); // No longer used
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
      // setIsSavingScore(false); // No longer used
    }
  };

  const handlePlayAgain = () => {
    // Reset all game state
    setFlowState("intro");
    setCurrentQuestion(1);
    setShowGame2(false);

    // Clear localStorage score
    if (typeof window !== "undefined") {
      localStorage.removeItem("userScore");
    }

    // Reset video state
    setCurrentTime(0);
    setIsPlaying(true);

    // Refresh user data
    const fetchUsersData = async () => {
      try {
        const response = await fetch("/api/users");
        if (response.ok) {
          const users = await response.json();
          const sortedUsers = users
            .sort((a: User, b: User) => b.score - a.score)
            .slice(0, 10);
          setTopUsers(sortedUsers);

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
    case "completed": {
      // Get userScore from localStorage (safe for SSR)
      let userScore = 0;
      if (typeof window !== "undefined") {
        userScore = parseInt(localStorage.getItem("userScore") || "0");
      }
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

            {/* Overall Score Section */}
            <div className="w-full max-w-md mx-auto mb-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200">
                <h2 className="text-xl md:text-2xl font-bold text-teal-600 mb-4 text-center font-['Noto_Sans_Thai']">
                  Overall Score
                </h2>

                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {isLoadingUsers ? (
                    // Loading state
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                      <p className="text-sm text-gray-600 mt-2 font-['Noto_Sans_Thai']">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  ) : topUsers.length > 0 ? (
                    // Display top users
                    topUsers.map((user, index) => {
                      const getRankColor = (rank: number) => {
                        if (rank === 1) return "bg-yellow-400"; // Gold
                        if (rank === 2) return "bg-gray-400"; // Silver
                        if (rank === 3) return "bg-orange-400"; // Bronze
                        return "bg-teal-400"; // Default
                      };

                      const rankColor = getRankColor(index + 1);
                      const isCurrentUser =
                        currentUser && user.user_id === currentUser.user_id;

                      return (
                        <div
                          key={user.user_id}
                          className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                            isCurrentUser
                              ? "bg-teal-100 border-2 border-teal-300"
                              : "bg-gray-50 hover:bg-gray-100"
                          }`}
                        >
                          {/* Rank Badge */}
                          <div
                            className={`w-8 h-8 ${rankColor} rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0`}
                          >
                            {index + 1}
                          </div>

                          {/* Profile Picture */}
                          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-gray-300 bg-gray-200 flex-shrink-0">
                            {user.profile_pic_url ? (
                              <Image
                                src={user.profile_pic_url}
                                alt={`${user.firstname} profile`}
                                width={32}
                                height={32}
                                className="object-cover w-full h-full"
                              />
                            ) : (
                              <div className="w-full h-full bg-teal-400 flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-white"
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

                          {/* User Info */}
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-sm text-gray-800 font-['Noto_Sans_Thai']">
                              {user.score} คะแนน
                            </div>
                            <div className="text-sm text-gray-600 font-['Noto_Sans_Thai'] truncate">
                              {user.firstname} {user.lastname}
                            </div>
                          </div>

                          {/* Current User Indicator */}
                          {isCurrentUser && (
                            <div className="text-teal-600 font-bold text-sm font-['Noto_Sans_Thai']">
                              คุณ
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    // No users found
                    <div className="text-center py-4">
                      <p className="text-gray-600 text-sm font-['Noto_Sans_Thai']">
                        ยังไม่มีข้อมูลผู้เล่น
                      </p>
                    </div>
                  )}
                </div>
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
              ref={videoRef}
              className="absolute top-0 left-0 w-full h-full object-cover"
              autoPlay
              loop
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
            >
              <source
                src="https://stinsgprofile.s3.ap-southeast-1.amazonaws.com/Assets/Game1/Introduction+Game.mp4"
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
