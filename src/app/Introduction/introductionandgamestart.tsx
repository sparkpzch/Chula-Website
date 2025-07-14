/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef } from "react";
import IntroductionToGame2 from "./introductiongame2";
// For certificate PDF generation
// These will be dynamically imported when needed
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

const IntroductionAndGameStart: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const { firstName, lastName } = useAppSelector((state) => state.user);
  const [isGeneratingCert, setIsGeneratingCert] = useState(false);
  const [certUrl, setCertUrl] = useState<string | null>(null);
  const [showGame2, setShowGame2] = useState(false);

  // Certificate generation logic
  const generateCertificate = async () => {
    setIsGeneratingCert(true);
    setCertUrl(null);
    const jsPDF = (await import("jspdf")).jsPDF;
    // Load the certificate image
    const certImg = new window.Image();
    certImg.src = "/picture/MockUpCert.png";
    certImg.onload = async () => {
      // Create a canvas to draw the image and text
      const canvas = document.createElement("canvas");
      canvas.width = certImg.width;
      canvas.height = certImg.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(certImg, 0, 0, certImg.width, certImg.height);
      // Draw the user's name in the center, 10px higher
      const fontSize = 72; // Increased font size for bigger name
      const name = `${firstName} ${lastName}`.trim() || "Anonymous";
      // Load the font from Google Fonts
      const notoFont = new FontFace(
        "Noto Sans Thai",
        "url(https://fonts.gstatic.com/s/notosansthai/v32/6xKhdSpbNNfDSE0r2C8FC3Q.woff2)"
      );
      try {
        await notoFont.load();
        (document as any).fonts.add(notoFont);
        ctx.font = `bold ${fontSize}px 'Noto Sans Thai', sans-serif`;
      } catch (e) {
        ctx.font = `bold ${fontSize}px sans-serif`;
      }
      ctx.fillStyle = "#222";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        name,
        certImg.width / 2,
        certImg.height / 2 - 25 // Move up by 15px more (total 25px)
      );
      // Convert canvas to image
      const dataUrl = canvas.toDataURL("image/png");
      // Create PDF
      const pdf = new jsPDF({
        orientation: certImg.width > certImg.height ? "l" : "p",
        unit: "px",
        format: [certImg.width, certImg.height],
      });
      pdf.addImage(dataUrl, "PNG", 0, 0, certImg.width, certImg.height);
      const pdfUrl = pdf.output("bloburl");
      setCertUrl(typeof pdfUrl === "string" ? pdfUrl : pdfUrl.toString());
      setIsGeneratingCert(false);
    };
    certImg.onerror = () => {
      setIsGeneratingCert(false);
      alert("Certificate image not found.");
    };
  };

  // Flow management using state machine
  const [flowState, setFlowState] = useState<FlowState>("intro");
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const totalQuestions = 10;
  // const [isSavingScore, setIsSavingScore] = useState(false); // No longer used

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
      // Certificate download UI and Play Game 2 button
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
        <div className="min-h-screen flex flex-col items-center justify-center bg-white">
          {/* Google Fonts import for Noto Sans Thai */}
          <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@100..900&display=swap');`}</style>
          <h1 className="text-3xl font-bold mb-6">ขอแสดงความยินดี!</h1>
          <p className="mb-4 text-lg">คุณได้ทำแบบทดสอบครบทุกข้อแล้ว</p>
          <button
            onClick={generateCertificate}
            disabled={isGeneratingCert}
            className="px-6 py-3 bg-pink-600 text-white rounded-lg shadow-lg hover:bg-pink-700 transition mb-4"
          >
            {isGeneratingCert
              ? "กำลังสร้างใบประกาศนียบัตร..."
              : "ดาวน์โหลดใบประกาศนียบัตร"}
          </button>
          {certUrl && (
            <a
              href={certUrl}
              download={`certificate_${firstName}_${lastName}.pdf`}
              className="block mt-2 text-blue-600 underline text-lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              คลิกที่นี่เพื่อดาวน์โหลดใบประกาศนียบัตร PDF
            </a>
          )}
          {/* Play Game 2 Button */}
          <button
            onClick={() => {
              if (canPlayGame2) setShowGame2(true);
            }}
            disabled={!canPlayGame2}
            className={`px-6 py-3 rounded-lg shadow-lg transition mb-4 mt-6 font-bold text-white ${
              canPlayGame2
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Play Game 2
          </button>
          {!canPlayGame2 && (
            <div className="text-red-600 font-semibold mt-1">
              คุณต้องได้คะแนนอย่างน้อย 10 คะแนนเพื่อเล่นเกมถัดไป
            </div>
          )}
          <div className="mt-8 relative">
            <img
              src="/picture/MockUpCert.png"
              alt="Certificate Preview"
              className="max-w-md w-full border shadow-lg rounded-lg"
            />
            {/* Name overlay, 10px higher, Noto Sans Thai */}
            <div
              className="absolute left-1/2"
              style={{
                top: "50%",
                transform: "translate(-50%, calc(-50% - 10px))",
                fontFamily: `'Noto Sans Thai', sans-serif`,
                fontWeight: 700,
                fontSize: 16, // Smaller preview font size
                color: "#222",
                width: "100%",
                textAlign: "center",
                pointerEvents: "none",
                userSelect: "none",
              }}
            >
              {firstName} {lastName}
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
