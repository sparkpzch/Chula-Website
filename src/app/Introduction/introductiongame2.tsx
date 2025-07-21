/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import PreQuestion2 from "../quiz/prequestion2";
import React, { useState, useEffect } from "react";
import { useAppSelector } from "../store/hooks";
import ClipTeacher1 from "../quiz/clipteacher1";
import ClipTeacher2 from "../quiz/clipteacher2";
import ClipTeacher3 from "../quiz/clipteacher3";
import ClipTeacher4 from "../quiz/clipteacher4";
import ClipTeacher5 from "../quiz/clipteacher5";
import ClipTeacher6 from "../quiz/clipteacher6";
import ClipTeacher7 from "../quiz/clipteacher7";
import ClipTeacher8 from "../quiz/clipteacher8";
import Clip14 from "../quiz/clip14";
import Clip15 from "../quiz/clip15";
import Clip16 from "../quiz/clip16";
import Clip17 from "../quiz/clip17";
import Clip18 from "../quiz/clip18";
import Clip19 from "../quiz/clip19";
import Clip20 from "../quiz/clip20";
import Feedback2_5 from "../quiz/feedback2_5";
import Feedback2_6 from "../quiz/feedback2_6";
import Feedback2_7 from "../quiz/feedback2_7";
import Feedback2_8 from "../quiz/feedback2_8";
import Clip7 from "../quiz/clip7";
import Clip8 from "../quiz/clip8";
import Clip10 from "../quiz/clip10";
import Clip11 from "../quiz/clip11";
import Clip12 from "../quiz/clip12";
import Clip13 from "../quiz/clip13";
import Feedback2_1_2 from "../quiz/feedback2_1_2";
import Feedback2_1_3 from "../quiz/feedback2_1_3";
import Feedback2_2 from "../quiz/feedback2_2";
import Feedback2_3 from "../quiz/feedback2_3";
import Feedback2_4 from "../quiz/feedback2_4";
import Question from "../components/question";
import QuestionGame2 from "../components/questiongame2";
import VideoQuestion from "../components/videoquestion";
import type { Choice } from "../components/types/videoquestion.types";

import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";
import { useCallback } from "react";

const IntroductionGame2 = () => {
  const [flowState, setFlowState] = useState("intro");
  const { email, firstName, lastName } = useAppSelector((state) => state.user);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  // Certificate generation state
  const [isGeneratingCert, setIsGeneratingCert] = useState(false);
  const [certUrl, setCertUrl] = useState<string | null>(null);
  const [showGame2, setShowGame2] = useState(false); // for consistency, but not used here

  // Certificate generation logic (copied and adapted from introductionandgamestart.tsx)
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
        (document.fonts as FontFaceSet).add(notoFont);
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

  // Save score to database function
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
        setScoreSaved(true);
      } else {
        console.error("Failed to save score:", data.error);
      }
    } catch (error) {
      console.error("Error saving score to database:", error);
    } finally {
      setIsSavingScore(false);
    }
  };

  // Save score to DB when completed
  useEffect(() => {
    // Save score if flowState is 'completed'
    if (flowState === "completed" && !scoreSaved) {
      let userScore = 0;
      if (typeof window !== "undefined") {
        userScore = parseInt(localStorage.getItem("userScore") || "0");
      }
      setFinalScore(userScore);
      if (!email) return;
      setIsSavingScore(true);
      fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, score: userScore }),
      })
        .then((res) => res.json())
        .then((data) => {
          setScoreSaved(true);
        })
        .catch((err) => {
          // Optionally handle error
        })
        .finally(() => setIsSavingScore(false));
    }
  }, [flowState, email, scoreSaved]);

  // --- Video background logic for intro state (moved hooks to top level) ---
  // Orientation hook for portrait/landscape detection (used in intro and question11)
  const { isPortrait } = useOrientation();
  const [introCurrentTime, setIntroCurrentTime] = useState(0);
  const [introDuration, setIntroDuration] = useState(0);
  const [introIsMuted, setIntroIsMuted] = useState(false); // Start unmuted
  const [introVolume, setIntroVolume] = useState(1);
  const [introShowVolumeSlider, setIntroShowVolumeSlider] = useState(false);
  const [introIsDragging, setIntroIsDragging] = useState(false);
  const [introIsPlaying, setIntroIsPlaying] = useState(true);
  const introVideoRef = React.useRef<HTMLVideoElement>(null!);
  const introProgressBarRef = React.useRef<HTMLDivElement>(null!);
  // Handler for Start button in intro
  const handleStart = useCallback(() => setFlowState("prequestion2"), []);
  
  // Handler for Skip button in intro
  const handleSkip = useCallback(() => setFlowState("prequestion2"), []);
  
  // Handler for PreQuestion2 complete
  const handlePreQuestion2Complete = useCallback(() => setFlowState("question11"), []);
  
  // Handler for Q11 next
  const handleQ11Next = useCallback((
    selectedAnswer: string,
    score: number,
    isCorrect?: boolean
  ) => {
    if (isCorrect) {
      // Any correct answer goes to clipteacher1
      setFlowState("clipteacher1");
    } else {
      // Wrong answers go to specific feedback based on choice
      if (selectedAnswer === "2") setFlowState("feedback2_1_2");
      else if (selectedAnswer === "3") setFlowState("feedback2_1_3");
      else setFlowState("feedback2_1_2"); // fallback feedback
    }
  }, []);
  
  // Handler for Q11 VideoQuestion choice selection
  const handleQ11ChoiceSelect = useCallback((choice: Choice, questionId: number) => {
    // For VideoQuestion, determine if the choice is correct based on score
    const isCorrect = choice.score > 0;
    
    // Map choice_id to answer number for the flow logic
    let answerNumber: string;
    if (choice.choice_id === 31) answerNumber = "1";
    else if (choice.choice_id === 32) answerNumber = "2"; 
    else if (choice.choice_id === 33) answerNumber = "3";
    else answerNumber = choice.choice_id.toString(); // fallback
    
    handleQ11Next(answerNumber, choice.score, isCorrect);
  }, [handleQ11Next]);
  
  // Retry handlers for Q11 feedback
  const handleRetryQ11_2 = useCallback(() => setFlowState("question11"), []);
  const handleRetryQ11_3 = useCallback(() => setFlowState("question11"), []);

  // Handlers for subsequent flow states (after prequestion2)

  // --- Updated flow for question12 after clipteacher1 ---
  const handleClipTeacher1Complete = () => setFlowState("question12");
  const handleQ12Next = (
    selectedAnswer: string,
    score: number,
    isCorrect?: boolean,
    isFirstTry?: boolean
  ) => {
    // For Question 12 flow:
    // Choice 1 (correct) -> clip7 -> clipteacher2
    // Choice 2 (correct) -> clip8 -> clipteacher2
    // Choice 3 or any wrong answer -> feedback2_2 -> retry until correct (no score on retry)
    
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "1") {
        setFlowState("clip7");
      } else if (selectedAnswer === "2") {
        setFlowState("clip8");
      } else {
        // Other correct answers go directly to clipteacher2
        setFlowState("clipteacher2");
      }
    } else {
      // Wrong answer -> go to feedback for retry
      setFlowState("feedback2_2");
    }
  };
  // After clip7 or clip8, always skip to clipteacher2
  const handleClip7Complete = () => setFlowState("clipteacher2");
  const handleClip8Complete = () => setFlowState("clipteacher2");
  // Retry for feedback2_2 (choice3) until correct
  const handleRetryQ12 = () => setFlowState("question12");

  // Q13: After clipteacher2
  const handleClipTeacher2Complete = () => setFlowState("question13");
  const handleQ13Next = (
    selectedAnswer: string,
    score: number,
    isCorrect?: boolean
  ) => {
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "1") setFlowState("clip10");
      else if (selectedAnswer === "2") setFlowState("clip11");
      else setFlowState("clipteacher3"); // fallback for other correct answers
    } else {
      // Wrong answer - show feedback
      setFlowState("feedback2_3");
    }
  };
  const handleClip10Complete = () => setFlowState("clipteacher3");
  const handleClip11Complete = () => setFlowState("clipteacher3");
  const handleRetryQ13 = () => setFlowState("question13");

  // Q14: After clipteacher3
  const handleClipTeacher3Complete = () => setFlowState("question14");
  const handleQ14Next = (
    selectedAnswer: string,
    score: number,
    isCorrect?: boolean
  ) => {
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "2") setFlowState("clip12");
      else if (selectedAnswer === "3") setFlowState("clip13");
      else setFlowState("clipteacher4"); // fallback for other correct answers
    } else {
      // Wrong answer - show feedback
      setFlowState("feedback2_4");
    }
  };
  const handleRetryQ14 = () => setFlowState("question14");
  const handleClip12Complete = () => setFlowState("clipteacher4");
  const handleClip13Complete = () => setFlowState("clipteacher4");

  // Q15: After clipteacher4
  const handleClipTeacher4Complete = () => setFlowState("question15");
  const handleQ15Next = (selectedAnswer: string, score: number, isCorrect?: boolean) => {
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "1") setFlowState("clip14");
      else if (selectedAnswer === "3") setFlowState("clip15");
      else setFlowState("clipteacher5"); // fallback for other correct answers
    } else {
      // Wrong answer - show feedback
      setFlowState("feedback2_5");
    }
  };
  const handleClip14Complete = () => setFlowState("clipteacher5");
  const handleClip15Complete = () => setFlowState("clipteacher5");
  const handleRetryQ15 = () => setFlowState("question15");

  // Q16: After clipteacher5
  const handleClipTeacher5Complete = () => setFlowState("question16");
  const handleQ16Next = (selectedAnswer: string, score: number, isCorrect?: boolean) => {
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "2") setFlowState("clip16");
      else if (selectedAnswer === "3") setFlowState("clip17");
      else setFlowState("clipteacher6"); // fallback for other correct answers
    } else {
      // Wrong answer - show feedback
      setFlowState("feedback2_6");
    }
  };
  const handleClip16Complete = () => setFlowState("clipteacher6");
  const handleClip17Complete = () => setFlowState("clipteacher6");
  const handleRetryQ16 = () => setFlowState("question16");

  // Q17: After clipteacher6
  const handleClipTeacher6Complete = () => setFlowState("question17");
  const handleQ17Next = (selectedAnswer: string, score: number, isCorrect?: boolean) => {
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "1") setFlowState("clip18");
      else if (selectedAnswer === "3") setFlowState("clip19");
      else setFlowState("clipteacher7"); // fallback for other correct answers
    } else {
      // Wrong answer - show feedback
      setFlowState("feedback2_7");
    }
  };
  const handleClip18Complete = () => setFlowState("clipteacher7");
  const handleClip19Complete = () => setFlowState("clipteacher7");
  const handleRetryQ17 = () => setFlowState("question17");

  // Q18: After clipteacher7
  const handleClipTeacher7Complete = () => setFlowState("question18");
  const handleQ18Next = (selectedAnswer: string, score: number, isCorrect?: boolean) => {
    if (isCorrect) {
      // Correct answer - show appropriate clip based on choice
      if (selectedAnswer === "1") setFlowState("clip20");
      else setFlowState("clipteacher8"); // fallback for other correct answers
    } else {
      // Wrong answer - show feedback
      setFlowState("feedback2_8");
    }
  };
  const handleClip20Complete = () => setFlowState("clipteacher8");
  const handleRetryQ18 = () => setFlowState("question18");

  // Final clipteacher8 completes the game and generates certificate
  const handleClipTeacher8Complete = async () => {
    // Save final score and show completion
    await saveScoreToDatabase();
    setFlowState("completed");
  };

  const introTogglePlayPause = useCallback(() => {
    if (introVideoRef.current) {
      if (introIsPlaying) {
        introVideoRef.current.pause();
      } else {
        introVideoRef.current.play();
      }
      setIntroIsPlaying(!introIsPlaying);
    }
  }, [introIsPlaying]);
  
  const introHandleTimeUpdate = useCallback(() => {
    if (introVideoRef.current && !introIsDragging) {
      setIntroCurrentTime(introVideoRef.current.currentTime);
    }
  }, [introIsDragging]);
  
  const introHandleLoadedMetadata = useCallback(() => {
    if (introVideoRef.current) {
      setIntroDuration(introVideoRef.current.duration);
    }
  }, []);
  
  const introToggleMute = useCallback(() => {
    if (introVideoRef.current) {
      introVideoRef.current.muted = !introVideoRef.current.muted;
      setIntroIsMuted(introVideoRef.current.muted);
    }
  }, []);
  
  const introHandleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setIntroVolume(newVolume);
    if (introVideoRef.current) {
      introVideoRef.current.volume = newVolume;
      if (newVolume === 0) {
        setIntroIsMuted(true);
        introVideoRef.current.muted = true;
      } else if (introIsMuted) {
        setIntroIsMuted(false);
        introVideoRef.current.muted = false;
      }
    }
  }, [introIsMuted]);
  
  const introHandleProgressBarClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (introProgressBarRef.current && introVideoRef.current) {
      const rect = introProgressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newTime = (clickX / width) * introDuration;
      introVideoRef.current.currentTime = newTime;
      setIntroCurrentTime(newTime);
    }
  }, [introDuration]);
  
  const introHandleProgressMouseDown = useCallback(() => setIntroIsDragging(true), []);
  const introHandleProgressMouseUp = useCallback(() => setIntroIsDragging(false), []);
  
  const introHandleProgressMouseMove = useCallback((
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    if (
      introIsDragging &&
      introProgressBarRef.current &&
      introVideoRef.current
    ) {
      const rect = introProgressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newTime = Math.max(
        0,
        Math.min(introDuration, (clickX / width) * introDuration)
      );
      introVideoRef.current.currentTime = newTime;
      setIntroCurrentTime(newTime);
    }
  }, [introIsDragging, introDuration]);

  // Keep video element's muted property in sync with state
  useEffect(() => {
    if (introVideoRef.current) {
      introVideoRef.current.muted = introIsMuted;
    }
  }, [introIsMuted]);

  switch (flowState) {
    case "intro":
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
              @media screen and (max-width: 768px) {
                body {
                  overflow: hidden;
                }
              }
              @media screen and (max-width: 768px) and (orientation: landscape) {
                .relative {
                  width: 100vw;
                  height: 100vh;
                }
              }
            `}</style>
            {/* Background Video */}
            <video
              ref={introVideoRef}
              className="absolute top-0 left-0 w-full h-full object-cover"
              autoPlay
              loop
              playsInline
              muted={false}
              onTimeUpdate={introHandleTimeUpdate}
              onLoadedMetadata={introHandleLoadedMetadata}
            >
              <source
                src="https://stinsgprofile.s3.ap-southeast-1.amazonaws.com/Assets/Game2/Introduction+Game+2.mp4"
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
            {/* Play/Pause Button in Center */}
            <button
              onClick={introTogglePlayPause}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-60 text-white p-4 rounded-full hover:bg-opacity-80 transition-all duration-300 z-20"
            >
              {introIsPlaying ? (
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
              currentTime={introCurrentTime}
              duration={introDuration}
              isMuted={introIsMuted}
              volume={introVolume}
              showVolumeSlider={introShowVolumeSlider}
              isDragging={introIsDragging}
              isPlaying={introIsPlaying}
              progressBarRef={introProgressBarRef}
              videoRef={introVideoRef}
              onProgressBarClick={introHandleProgressBarClick}
              onProgressMouseDown={introHandleProgressMouseDown}
              onProgressMouseUp={introHandleProgressMouseUp}
              onProgressMouseMove={introHandleProgressMouseMove}
              onTogglePlayPause={introTogglePlayPause}
              onToggleMute={introToggleMute}
              onVolumeChange={introHandleVolumeChange}
              onVolumeSliderShow={setIntroShowVolumeSlider}
            />
            {/* Skip Button */}
            <button
              onClick={handleSkip}
              className="absolute bottom-8 left-8 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
            >
              Skip
            </button>
            {/* Start Button */}
            <button
              className="absolute bottom-8 right-8 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
              onClick={handleStart}
            >
              Start
            </button>
          </div>
        </>
      );

    case "prequestion2":
      return <PreQuestion2 onComplete={handlePreQuestion2Complete} />;
    case "question11":
      // Show overlay only if in portrait mode
      return (
        <>
          <PortraitWarningOverlay isVisible={isPortrait} />
          <VideoQuestion questionId={11} onChoiceSelect={handleQ11ChoiceSelect} showScores={false} />
        </>
      );
    case "feedback2_1_2":
      return <Feedback2_1_2 onRetry={handleRetryQ11_2} />;
    case "feedback2_1_3":
      return <Feedback2_1_3 onRetry={handleRetryQ11_3} />;
    case "clipteacher1":
      return <ClipTeacher1 onComplete={handleClipTeacher1Complete} />;
    case "question12":
      return <QuestionGame2 questionNumber={12} onNext={handleQ12Next} />;
    case "clip7":
      return <Clip7 onComplete={handleClip7Complete} />;
    case "clip8":
      return <Clip8 onComplete={handleClip8Complete} />;
    case "feedback2_2":
      return <Feedback2_2 onRetry={handleRetryQ12} />;
    case "clipteacher2":
      return <ClipTeacher2 onComplete={handleClipTeacher2Complete} />;
    case "question13":
      return <QuestionGame2 questionNumber={13} onNext={handleQ13Next} />;
    case "clip10":
      return <Clip10 onComplete={handleClip10Complete} />;
    case "clip11":
      return <Clip11 onComplete={handleClip11Complete} />;
    case "feedback2_3":
      return <Feedback2_3 onRetry={handleRetryQ13} />;
    case "clipteacher3":
      return <ClipTeacher3 onComplete={handleClipTeacher3Complete} />;
    case "question14":
      return <QuestionGame2 questionNumber={14} onNext={handleQ14Next} />;
    case "feedback2_4":
      return <Feedback2_4 onRetry={handleRetryQ14} />;
    case "clip12":
      return <Clip12 onComplete={handleClip12Complete} />;
    case "clip13":
      return <Clip13 onComplete={handleClip13Complete} />;
    case "clipteacher4":
      return <ClipTeacher4 onComplete={handleClipTeacher4Complete} />;
    case "question15":
      return <QuestionGame2 questionNumber={15} onNext={handleQ15Next} />;
    case "feedback2_5":
      return <Feedback2_5 onRetry={handleRetryQ15} />;
    case "clip14":
      return <Clip14 onComplete={handleClip14Complete} />;
    case "clip15":
      return <Clip15 onComplete={handleClip15Complete} />;
    case "clipteacher5":
      return <ClipTeacher5 onComplete={handleClipTeacher5Complete} />;
    case "question16":
      return <QuestionGame2 questionNumber={16} onNext={handleQ16Next} />;
    case "feedback2_6":
      return <Feedback2_6 onRetry={handleRetryQ16} />;
    case "clip16":
      return <Clip16 onComplete={handleClip16Complete} />;
    case "clip17":
      return <Clip17 onComplete={handleClip17Complete} />;
    case "clipteacher6":
      return <ClipTeacher6 onComplete={handleClipTeacher6Complete} />;
    case "question17":
      return <QuestionGame2 questionNumber={17} onNext={handleQ17Next} />;
    case "feedback2_7":
      return <Feedback2_7 onRetry={handleRetryQ17} />;
    case "clip18":
      return <Clip18 onComplete={handleClip18Complete} />;
    case "clip19":
      return <Clip19 onComplete={handleClip19Complete} />;
    case "clipteacher7":
      return <ClipTeacher7 onComplete={handleClipTeacher7Complete} />;
    case "question18":
      return <QuestionGame2 questionNumber={18} onNext={handleQ18Next} />;
    case "feedback2_8":
      return <Feedback2_8 onRetry={handleRetryQ18} />;
    case "clip20":
      return <Clip20 onComplete={handleClip20Complete} />;
    case "clipteacher8":
      return <ClipTeacher8 onComplete={handleClipTeacher8Complete} />;
    case "completed": {
      // Certificate download UI and Play Game 2 button (no Play Game 3 yet)
      // Get userScore from localStorage (safe for SSR)
      let userScore = 0;
      if (typeof window !== "undefined") {
        userScore = parseInt(localStorage.getItem("userScore") || "0");
      }
      // const canPlayGame3 = userScore >= 10; // Not used yet
      return (
        <div className="min-h-screen relative overflow-hidden">
          {/* Google Fonts import for Noto Sans Thai */}
          <style jsx>{`
            @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@100..900&display=swap');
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
                <div className="w-full h-full rounded-full bg-gradient-to-br from-pink-400 to-pink-600 p-1">
                  <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center">
                    <div className="w-full h-full bg-pink-500 flex items-center justify-center">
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
                  </div>
                </div>
              </div>

              {/* User Name */}
              <h1 className="text-2xl md:text-3xl font-bold text-pink-700 mb-2 font-['Noto_Sans_Thai']">
                {firstName} {lastName}
              </h1>

              {/* Score Display */}
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl px-6 py-3 mx-auto inline-block shadow-lg border border-pink-200">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-pink-600 font-medium font-['Noto_Sans_Thai']">
                    คะแนนที่ได้
                  </span>
                  <span className="text-2xl font-bold text-pink-700">
                    {userScore}
                  </span>
                </div>
              </div>

              {/* Congratulations Message */}
              <div className="mt-6 bg-white/60 backdrop-blur-sm rounded-xl px-6 py-4 mx-auto max-w-md shadow-lg">
                <p className="text-pink-700 font-medium font-['Noto_Sans_Thai']">
                  ขอแสดงความยินดี! คุณได้ทำแบบทดสอบครบทุกข้อแล้ว
                </p>
              </div>

              {/* Score Saving Status */}
              {isSavingScore && (
                <div className="mt-4 bg-orange-100 backdrop-blur-sm rounded-xl px-4 py-2 mx-auto inline-block shadow-lg border border-orange-200">
                  <span className="text-orange-600 font-medium font-['Noto_Sans_Thai']">
                    กำลังบันทึกคะแนน...
                  </span>
                </div>
              )}
              
              {scoreSaved && !isSavingScore && (
                <div className="mt-4 bg-green-100 backdrop-blur-sm rounded-xl px-4 py-2 mx-auto inline-block shadow-lg border border-green-200">
                  <span className="text-green-600 font-medium font-['Noto_Sans_Thai']">
                    คะแนนของคุณถูกบันทึกแล้ว!
                  </span>
                </div>
              )}
            </div>

            {/* Certificate Section */}
            <div className="w-full max-w-lg mx-auto mb-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200">
                <h2 className="text-xl md:text-2xl font-bold text-pink-600 mb-4 text-center font-['Noto_Sans_Thai']">
                  ใบประกาศนียบัตร
                </h2>

                {/* Certificate Preview */}
                <div className="relative mb-4">
                  <img
                    src="/picture/MockUpCert.png"
                    alt="Certificate Preview"
                    className="w-full border shadow-lg rounded-lg"
                  />
                  {/* Name overlay, 10px higher, Noto Sans Thai */}
                  <div
                    className="absolute left-1/2"
                    style={{
                      top: "50%",
                      transform: "translate(-50%, calc(-50% - 10px))",
                      fontFamily: `'Noto Sans Thai', sans-serif`,
                      fontWeight: 700,
                      fontSize: "clamp(10px, 2vw, 16px)", // Responsive font size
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

                {/* Certificate Download Button */}
                <button
                  onClick={generateCertificate}
                  disabled={isGeneratingCert}
                  className="w-full px-6 py-4 rounded-2xl shadow-lg transition-all duration-300 font-bold text-lg font-['Noto_Sans_Thai'] bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600 text-white transform hover:scale-105 shadow-pink-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isGeneratingCert
                    ? "กำลังสร้างใบประกาศนียบัตร..."
                    : "ดาวน์โหลดใบประกาศนียบัตร"}
                </button>

                {/* Certificate Download Link */}
                {certUrl && (
                  <div className="mt-4 text-center">
                    <a
                      href={certUrl}
                      download={`certificate_${firstName}_${lastName}.pdf`}
                      className="inline-block text-blue-600 underline font-medium font-['Noto_Sans_Thai'] hover:text-blue-800 transition-colors"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      คลิกที่นี่เพื่อดาวน์โหลดใบประกาศนียบัตร PDF
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }
    default:
      return null;
  }
};

export default IntroductionGame2;
