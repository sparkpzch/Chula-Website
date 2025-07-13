/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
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

import VideoControls from "../components/VideoControls";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";

const IntroductionGame2 = () => {
  const [flowState, setFlowState] = useState("intro");
  const { email, firstName, lastName } = useAppSelector((state) => state.user);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);
  const [finalScore, setFinalScore] = useState<number | null>(null);

  // Save score to DB when completed
  useEffect(() => {
    if (flowState === "completed" && !scoreSaved) {
      // Get score from localStorage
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
  const [introCurrentTime, setIntroCurrentTime] = useState(0);
  const [introDuration, setIntroDuration] = useState(0);
  const [introIsMuted, setIntroIsMuted] = useState(false);
  const [introVolume, setIntroVolume] = useState(1);
  const [introShowVolumeSlider, setIntroShowVolumeSlider] = useState(false);
  const [introIsDragging, setIntroIsDragging] = useState(false);
  const [introIsPlaying, setIntroIsPlaying] = useState(true);
  const introVideoRef = React.useRef<HTMLVideoElement>(null!);
  const introProgressBarRef = React.useRef<HTMLDivElement>(null!);
  // Handler for Start button in intro
  const handleStart = () => setFlowState("question11");
  // Handler for Q11 next
  const handleQ11Next = (
    selectedAnswer: string,
    score: number,
    _isCorrect?: boolean
  ) => {
    if (score === 10) setFlowState("clipteacher1");
    else if (score === -5 && selectedAnswer === "2")
      setFlowState("feedback2_1_2");
    else if (score === -5 && selectedAnswer === "3")
      setFlowState("feedback2_1_3");
    else setFlowState("clipteacher1"); // fallback
  };
  // Retry handlers for Q11 feedback
  const handleRetryQ11_2 = () => setFlowState("question11");
  const handleRetryQ11_3 = () => setFlowState("question11");
  const { isPortrait } = useOrientation();

  const introTogglePlayPause = () => {
    if (introVideoRef.current) {
      if (introIsPlaying) {
        introVideoRef.current.pause();
      } else {
        introVideoRef.current.play();
      }
      setIntroIsPlaying(!introIsPlaying);
    }
  };
  const introHandleTimeUpdate = () => {
    if (introVideoRef.current && !introIsDragging) {
      setIntroCurrentTime(introVideoRef.current.currentTime);
    }
  };
  const introHandleLoadedMetadata = () => {
    if (introVideoRef.current) {
      setIntroDuration(introVideoRef.current.duration);
    }
  };
  const introToggleMute = () => {
    if (introVideoRef.current) {
      introVideoRef.current.muted = !introVideoRef.current.muted;
      setIntroIsMuted(introVideoRef.current.muted);
    }
  };
  const introHandleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
  };
  const introHandleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (introProgressBarRef.current && introVideoRef.current) {
      const rect = introProgressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newTime = (clickX / width) * introDuration;
      introVideoRef.current.currentTime = newTime;
      setIntroCurrentTime(newTime);
    }
  };
  const introHandleProgressMouseDown = () => setIntroIsDragging(true);
  const introHandleProgressMouseUp = () => setIntroIsDragging(false);
  const introHandleProgressMouseMove = (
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
  };

  // ...existing code...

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
              onTimeUpdate={introHandleTimeUpdate}
              onLoadedMetadata={introHandleLoadedMetadata}
            >
              <source
                src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044900/Introduction_Game_2_ep8hqc.mp4"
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
      const handleClipTeacher1Complete = () => setFlowState("question12");
      const handleQ12Next = (
        selectedAnswer: string,
        score: number,
        _isCorrect?: boolean
      ) => {
        if (score === 10 && selectedAnswer === "1") setFlowState("clip7");
        else if (score === 10 && selectedAnswer === "2") setFlowState("clip8");
        else if (score === -5) setFlowState("feedback2_2");
        else setFlowState("clipteacher2"); // fallback
      };
      const handleClip7Complete = () => setFlowState("clipteacher2");
      const handleClip8Complete = () => setFlowState("clipteacher2");
      const handleRetryQ12 = () => setFlowState("question12");

      // Q13: After clipteacher2
      const handleClipTeacher2Complete = () => setFlowState("question13");
      const handleQ13Next = (
        selectedAnswer: string,
        score: number,
        _isCorrect?: boolean
      ) => {
        if (score === 5 && selectedAnswer === "1") setFlowState("clip10");
        else if (score === 10 && selectedAnswer === "2") setFlowState("clip11");
        else if (score === -5) setFlowState("feedback2_3");
        else setFlowState("clipteacher3"); // fallback
      };
      const handleClip10Complete = () => setFlowState("clipteacher3");
      const handleClip11Complete = () => setFlowState("clipteacher3");
      const handleRetryQ13 = () => setFlowState("question13");

      // Q14: After clipteacher3
      const handleClipTeacher3Complete = () => setFlowState("question14");
      const handleQ14Next = (
        selectedAnswer: string,
        score: number,
        _isCorrect?: boolean
      ) => {
        if (score === -5 && selectedAnswer === "1") setFlowState("feedback2_4");
        else if (score === 10 && selectedAnswer === "2") setFlowState("clip12");
        else if (score === 10 && selectedAnswer === "3") setFlowState("clip13");
        else setFlowState("clipteacher4"); // fallback
      };
      const handleRetryQ14 = () => setFlowState("question14");
      const handleClip12Complete = () => setFlowState("clipteacher4");
      const handleClip13Complete = () => setFlowState("clipteacher4");

      // Q15: After clipteacher4
      const handleClipTeacher4Complete = () => setFlowState("question15");
      const handleQ15Next = (selectedAnswer: string, score: number) => {
        if (score === 10 && selectedAnswer === "1") setFlowState("clip14");
        else if (score === -5 && selectedAnswer === "2")
          setFlowState("feedback2_5");
        else if (score === 10 && selectedAnswer === "3") setFlowState("clip15");
        else setFlowState("clipteacher5"); // fallback
      };
      const handleClip14Complete = () => setFlowState("clipteacher5");
      const handleClip15Complete = () => setFlowState("clipteacher5");
      const handleRetryQ15 = () => setFlowState("question15");

      // Q16: After clipteacher5
      const handleClipTeacher5Complete = () => setFlowState("question16");
      const handleQ16Next = (selectedAnswer: string, score: number) => {
        if (score === -5 && selectedAnswer === "1") setFlowState("feedback2_6");
        else if (score === 10 && selectedAnswer === "2") setFlowState("clip16");
        else if (score === 10 && selectedAnswer === "3") setFlowState("clip17");
        else setFlowState("clipteacher6"); // fallback
      };
      const handleClip16Complete = () => setFlowState("clipteacher6");
      const handleClip17Complete = () => setFlowState("clipteacher6");
      const handleRetryQ16 = () => setFlowState("question16");

      // Q17: After clipteacher6
      const handleClipTeacher6Complete = () => setFlowState("question17");
      const handleQ17Next = (selectedAnswer: string, score: number) => {
        if (score === 10 && selectedAnswer === "1") setFlowState("clip18");
        else if (score === -5 && selectedAnswer === "2")
          setFlowState("feedback2_7");
        else if (score === 10 && selectedAnswer === "3") setFlowState("clip19");
        else setFlowState("clipteacher7"); // fallback
      };
      const handleClip18Complete = () => setFlowState("clipteacher7");
      const handleClip19Complete = () => setFlowState("clipteacher7");
      const handleRetryQ17 = () => setFlowState("question17");

      // Q18: After clipteacher7
      const handleClipTeacher7Complete = () => setFlowState("question18");
      const handleQ18Next = (
        selectedAnswer: string,
        score: number,
        _isCorrect?: boolean,
        _isFirstTry?: boolean
      ) => {
        if (score === 10 && selectedAnswer === "1") setFlowState("clip20");
        else if (score === -5 && selectedAnswer === "2")
          setFlowState("feedback2_8");
        else setFlowState("clipteacher8"); // fallback
      };
      const handleClip20Complete = () => setFlowState("clipteacher8");
      const handleRetryQ18 = () => setFlowState("question18");
      const handleClipTeacher8Complete = () => setFlowState("completed");

      // Render state machine
      switch (flowState) {
        case "intro": {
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
                  onTimeUpdate={introHandleTimeUpdate}
                  onLoadedMetadata={introHandleLoadedMetadata}
                >
                  <source
                    src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044900/Introduction_Game_2_ep8hqc.mp4"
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
        }
        case "question11":
          return <Question questionNumber={11} onNext={handleQ11Next} />;
        case "feedback2_1_2":
          return <Feedback2_1_2 onRetry={handleRetryQ11_2} />;
        case "feedback2_1_3":
          return <Feedback2_1_3 onRetry={handleRetryQ11_3} />;
        case "clipteacher1":
          return <ClipTeacher1 onComplete={handleClipTeacher1Complete} />;
        case "question12":
          return <Question questionNumber={12} onNext={handleQ12Next} />;
        case "clip7":
          return <Clip7 onComplete={handleClip7Complete} />;
        case "clip8":
          return <Clip8 onComplete={handleClip8Complete} />;
        case "feedback2_2":
          return <Feedback2_2 onRetry={handleRetryQ12} />;
        case "clipteacher2":
          return <ClipTeacher2 onComplete={handleClipTeacher2Complete} />;
        case "question13":
          return <Question questionNumber={13} onNext={handleQ13Next} />;
        case "clip10":
          return <Clip10 onComplete={handleClip10Complete} />;
        case "clip11":
          return <Clip11 onComplete={handleClip11Complete} />;
        case "feedback2_3":
          return <Feedback2_3 onRetry={handleRetryQ13} />;
        case "clipteacher3":
          return <ClipTeacher3 onComplete={handleClipTeacher3Complete} />;
        case "question14":
          return <Question questionNumber={14} onNext={handleQ14Next} />;
        case "feedback2_4":
          return <Feedback2_4 onRetry={handleRetryQ14} />;
        case "clip12":
          return <Clip12 onComplete={handleClip12Complete} />;
        case "clip13":
          return <Clip13 onComplete={handleClip13Complete} />;
        case "clipteacher4":
          return <ClipTeacher4 onComplete={handleClipTeacher4Complete} />;
        case "question15":
          return <Question questionNumber={15} onNext={handleQ15Next} />;
        case "feedback2_5":
          return <Feedback2_5 onRetry={handleRetryQ15} />;
        case "clip14":
          return <Clip14 onComplete={handleClip14Complete} />;
        case "clip15":
          return <Clip15 onComplete={handleClip15Complete} />;
        case "clipteacher5":
          return <ClipTeacher5 onComplete={handleClipTeacher5Complete} />;
        case "question16":
          return <Question questionNumber={16} onNext={handleQ16Next} />;
        case "feedback2_6":
          return <Feedback2_6 onRetry={handleRetryQ16} />;
        case "clip16":
          return <Clip16 onComplete={handleClip16Complete} />;
        case "clip17":
          return <Clip17 onComplete={handleClip17Complete} />;
        case "clipteacher6":
          return <ClipTeacher6 onComplete={handleClipTeacher6Complete} />;
        case "question17":
          return <Question questionNumber={17} onNext={handleQ17Next} />;
        case "feedback2_7":
          return <Feedback2_7 onRetry={handleRetryQ17} />;
        case "clip18":
          return <Clip18 onComplete={handleClip18Complete} />;
        case "clip19":
          return <Clip19 onComplete={handleClip19Complete} />;
        case "clipteacher7":
          return <ClipTeacher7 onComplete={handleClipTeacher7Complete} />;
        case "question18":
          return <Question questionNumber={18} onNext={handleQ18Next} />;
        case "feedback2_8":
          return <Feedback2_8 onRetry={handleRetryQ18} />;
        case "clip20":
          return <Clip20 onComplete={handleClip20Complete} />;
        case "clipteacher8":
          return <ClipTeacher8 onComplete={handleClipTeacher8Complete} />;
        case "completed":
          return (
            <div className="flex flex-col items-center justify-center h-screen">
              <h2 className="text-2xl font-bold mb-4">Game 2 Completed!</h2>
              {isSavingScore ? (
                <div className="mt-4 text-lg text-pink-600">
                  กำลังบันทึกคะแนน...
                </div>
              ) : scoreSaved ? (
                <>
                  <div className="mt-2 text-green-600 text-lg">
                    คะแนนของคุณถูกบันทึกแล้ว!
                  </div>
                  <div className="mt-2 text-lg">
                    คะแนนรวม: {finalScore ?? 0}
                  </div>
                  {/* Certificate download button placeholder */}
                  <div className="mt-6 text-center">
                    <span className="block text-lg font-bold">
                      {firstName} {lastName}
                    </span>
                    <span className="block text-gray-500">{email}</span>
                    {/* TODO: Add certificate download logic here if needed */}
                  </div>
                </>
              ) : null}
            </div>
          );
        default:
          return null;
      }
  }
};

export default IntroductionGame2;
