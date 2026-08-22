"use client";

// For Question 2 6 8 9 10 only
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useAppSelector } from "../store/hooks";
import { useBackgroundMusic } from "./BackgroundMusicContext";
import { safeLocalStorage, safeSessionStorage } from "@/lib/storage";
import { VIDEOS } from "@/lib/video-config";
import { saveScoreToDatabase } from "@/lib/saveScore";

interface Choice {
  choice_id: number;
  choice_text: string;
  score: number;
}

interface QuestionData {
  question_id: number;
  title: string;
  choices: Choice[];
}

interface QuestionProps {
  questionNumber?: number;
  totalQuestions?: number;
  onNext?: (
    selectedAnswer: string,
    score: number,
    isCorrect: boolean,
    isFirstTry: boolean
  ) => void;
  onComplete?: () => void;
}

// Function to get video URL based on question number
// Use local public assets so they work offline/without S3
const getVideoUrl = (questionNum: number): string => {
  const videoMap: Record<number, string> = {
    2: VIDEOS.game1.clipGame1_2,
    6: VIDEOS.game1.clipGame1_6,
    8: VIDEOS.game1.clipGame1_8,
    9: VIDEOS.game1.clipGame1_9,
    10: VIDEOS.game1.clipGame1_10,
  };
  return videoMap[questionNum] || "";
};

const getTimeLimitForQuestion = (questionNum: number): number => {
  return [2, 6, 8, 9, 10].includes(questionNum) ? 120 : 60;
};

const Question: React.FC<QuestionProps> = ({
  questionNumber = 1,
  totalQuestions = 10,
  onNext,
  onComplete,
}) => {
  const { firstName, lastName, email } = useAppSelector((state) => state.user);
  const { sfxVolume, sfxEnabled } = useBackgroundMusic();

  // Helper function to render text with line breaks
  const renderTextWithLineBreaks = (text: string) => {
    return text.split("\\n").map((line, index, array) => (
      <React.Fragment key={index}>
        {line}
        {index < array.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  const timeLimit = getTimeLimitForQuestion(questionNumber);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [selectedScore, setSelectedScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(timeLimit);
  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");
  const [totalScore, setTotalScore] = useState<number>(0);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [celebrationMessage, setCelebrationMessage] = useState<string>("");
  const correctAudioRef = useRef<HTMLAudioElement | null>(null);
  const incorrectAudioRef = useRef<HTMLAudioElement | null>(null);
  const countdownAudioRef = useRef<HTMLAudioElement | null>(null);
  const questionVideoRef = useRef<HTMLVideoElement | null>(null);

  const stopCountdownAudio = useCallback(() => {
    const countdownAudio = countdownAudioRef.current;
    if (countdownAudio) {
      countdownAudio.pause();
      countdownAudio.currentTime = 0;
    }
  }, []);

  // Track failed questions for session management
  const addFailedQuestion = useCallback((questionNum: number) => {
    const failed = safeSessionStorage.getItem("failedQuestions");
    const failedSet = failed ? new Set(JSON.parse(failed)) : new Set();
    failedSet.add(questionNum);
    safeSessionStorage.setItem(
      "failedQuestions",
      JSON.stringify([...failedSet])
    );
  }, []);

  // Load score from localStorage on component mount
  useEffect(() => {
    // Check if this is a page refresh by looking for a session flag
    const isNewSession = !safeSessionStorage.getItem("gameSessionStarted");

    if (isNewSession) {
      // Reset score for new session (page refresh or new visit)
      safeLocalStorage.setItem("userScore", "0");
      safeSessionStorage.setItem("gameSessionStarted", "true");
      safeSessionStorage.setItem("failedQuestions", "[]"); // Reset failed questions
      setTotalScore(0);
    } else {
      // Load existing score for ongoing session
      const savedScore = safeLocalStorage.getItem("userScore");
      if (savedScore) {
        setTotalScore(parseInt(savedScore));
      }
    }
  }, []);

  useEffect(() => {
    const fetchQuestion = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/questions?id=${questionNumber}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("Failed to fetch question");
        }

        const data = await response.json();
        setQuestionData(data);
      } catch (err) {
        setError("Failed to load question");
        console.error("Error fetching question:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestion();

    // Reset attempt count when question number changes (including when returning from feedback)
    setAttemptCount(0);
    setSelectedAnswer("");
    setSelectedScore(0);
    setShowFeedback(false);
    stopCountdownAudio();
    setTimeLeft(timeLimit);
  }, [questionNumber, timeLimit, stopCountdownAudio]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const correctAudio = new Audio("/sfx/Correct.mp3");
    correctAudio.preload = "auto";
    correctAudio.volume = 0;
    correctAudioRef.current = correctAudio;

    const incorrectAudio = new Audio("/sfx/Incorrect.mp3");
    incorrectAudio.preload = "auto";
    incorrectAudio.volume = 0;
    incorrectAudioRef.current = incorrectAudio;

    const countdownAudio = new Audio("/sfx/Tiktok clock sound effect.mp3");
    countdownAudio.preload = "auto";
    countdownAudio.loop = true;
    countdownAudio.volume = 0;
    countdownAudioRef.current = countdownAudio;

    return () => {
      if (correctAudioRef.current) {
        correctAudioRef.current.pause();
        correctAudioRef.current = null;
      }
      if (incorrectAudioRef.current) {
        incorrectAudioRef.current.pause();
        incorrectAudioRef.current = null;
      }
      if (countdownAudioRef.current) {
        countdownAudioRef.current.pause();
        countdownAudioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const effectiveVolume = sfxEnabled ? sfxVolume : 0;
    const audios = [
      correctAudioRef.current,
      incorrectAudioRef.current,
      countdownAudioRef.current,
    ];

    audios.forEach((audio) => {
      if (!audio) return;
      audio.volume = effectiveVolume;
      if (!sfxEnabled) {
        audio.pause();
      }
    });
  }, [sfxEnabled, sfxVolume]);

  useEffect(() => {
    const countdownAudio = countdownAudioRef.current;
    if (!countdownAudio) return;

    if (timeLeft > 0 && timeLeft <= 15 && sfxEnabled) {
      if (countdownAudio.paused) {
        countdownAudio.currentTime = 0;
        const playPromise = countdownAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      }
    } else if (!countdownAudio.paused) {
      countdownAudio.pause();
      countdownAudio.currentTime = 0;
    }
  }, [timeLeft, sfxEnabled]);

  // Autoplay the question video whenever this question is reached
  useEffect(() => {
    const video = questionVideoRef.current;
    if (!video) return;

    video.currentTime = 0;
    video.muted = false;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Browser blocked audible autoplay — fall back to muted
        // autoplay so the clip still starts; controls let the
        // viewer unmute manually.
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }, [questionNumber]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const getProgressPercentage = (): number => {
    return (timeLeft / timeLimit) * 100;
  };

  const updateScore = (scoreChange: number) => {
    const newScore = totalScore + scoreChange;
    setTotalScore(newScore);
    safeLocalStorage.setItem("userScore", newScore.toString());
    saveScoreToDatabase(email, newScore);
  };

  const playSound = (audio: HTMLAudioElement | null) => {
    if (!audio || !sfxEnabled) return;
    audio.pause();
    audio.currentTime = 0;
    audio.volume = sfxVolume;
    if (audio.volume <= 0) return;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {});
    }
  };

  const isCorrectAnswer = (score: number): boolean => {
    return score === 10 || score === 5;
  };

  const handleAnswerSelect = (choiceId: string, score: number) => {
    setSelectedAnswer(choiceId);
    setSelectedScore(score);
  };

  const handleNext = () => {
    if (!selectedAnswer || !questionData) return;

    stopCountdownAudio();

    const isCorrect = isCorrectAnswer(selectedScore);
    const isFirstTry = attemptCount === 0;
    const timedOut = timeLeft <= 0;

    setAttemptCount((prev) => prev + 1);

    let pointsToAward = 0;

    if (isCorrect) {
      playSound(correctAudioRef.current);
      if (timedOut) {
        setCelebrationMessage(`⏰ หมดเวลา! คำตอบถูกต้อง แต่ไม่ได้รับคะแนน`);
      } else if (isFirstTry) {
        pointsToAward = selectedScore;
        updateScore(pointsToAward);
        setCelebrationMessage(`🎉 ยอดเยี่ยม! +${pointsToAward} คะแนน`);
      } else {
        setCelebrationMessage(`✅ ถูกต้อง! ดีมาก`);
      }

      setShowCelebration(true);

      setTimeout(() => {
        setShowCelebration(false);

        if (onNext) {
          const choiceIndex = questionData.choices.findIndex(
            (choice) => choice.choice_id.toString() === selectedAnswer
          );
          const answerPosition = (choiceIndex + 1).toString();

          onNext(answerPosition, pointsToAward, true, isFirstTry);
        }
      }, 2500);
    } else {
      playSound(incorrectAudioRef.current);
      if (timedOut || isFirstTry) {
        updateScore(-5);
        addFailedQuestion(questionNumber);
        setFeedbackMessage(
          timedOut
            ? `หมดเวลาแล้ว! คุณถูกหัก 5 คะแนน กรุณาลองใหม่`
            : `ผิด! คุณถูกหัก 5 คะแนน กรุณาลองใหม่`
        );
      } else {
        setFeedbackMessage(`ผิด! กรุณาลองใหม่`);
      }

      setShowFeedback(true);

      setTimeout(() => {
        setShowFeedback(false);
        setSelectedAnswer("");
        setSelectedScore(0);
      }, 2000);
    }
  };

  if (isLoading) {
    return (
      <div
        className="min-h-screen p-4 flex items-center justify-center"
        style={{
          backgroundImage: "url(/picture/background_orange.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-500"></div>
          <p className="mt-4 text-gray-600">Loading question...</p>
        </div>
      </div>
    );
  }

  if (error || !questionData) {
    return (
      <div
        className="min-h-screen p-4 flex items-center justify-center"
        style={{
          backgroundImage: "url(/picture/background_orange.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="text-center">
          <p className="text-red-500 text-lg">
            {error || "Question not found"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show celebration overlay for correct answers
  if (showCelebration) {
    return (
      <div
        className="min-h-screen p-4 flex items-center justify-center relative overflow-hidden"
        style={{
          backgroundImage: "url(/picture/background_orange.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Confetti Animation */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              <div
                className={`w-3 h-3 rounded-full ${
                  [
                    "bg-pink-400",
                    "bg-yellow-400",
                    "bg-green-400",
                    "bg-blue-400",
                    "bg-purple-400",
                  ][Math.floor(Math.random() * 5)]
                }`}
                style={{
                  transform: `rotate(${Math.random() * 360}deg)`,
                }}
              />
            </div>
          ))}
        </div>

        {/* Success Card */}
        <div className="bg-white rounded-lg shadow-2xl p-8 text-center max-w-md transform animate-pulse">
          <div className="text-6xl mb-4 animate-bounce">🎉</div>
          <div className="text-4xl text-green-500 mb-4 animate-pulse">✓</div>
          <p className="text-2xl font-bold text-green-600 mb-4 animate-pulse">
            {celebrationMessage}
          </p>
          <p className="text-lg text-gray-600 mb-2">คะแนนรวม: {totalScore}</p>
          <div className="flex justify-center space-x-2 mt-4">
            <div
              className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
              style={{ animationDelay: "0s" }}
            ></div>
            <div
              className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            ></div>
            <div
              className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            ></div>
          </div>
        </div>

        {/* Sparkle Effects */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={`sparkle-${i}`}
              className="absolute text-yellow-400 animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                fontSize: `${12 + Math.random() * 8}px`,
              }}
            >
              ✨
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Show feedback overlay for wrong answers
  if (showFeedback) {
    return (
      <div
        className="min-h-screen p-4 flex items-center justify-center"
        style={{
          backgroundImage: "url(/picture/background_orange.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="bg-white rounded-lg shadow-lg p-8 text-center max-w-md">
          <div className="text-4xl text-red-500 mb-4 animate-bounce">✗</div>
          <p className="text-lg mb-4">{feedbackMessage}</p>
          <p className="text-sm text-gray-600">คะแนนรวม: {totalScore}</p>
          <div className="mt-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  // Display user's name or fallback to default
  const displayName =
    firstName && lastName ? `${firstName} ${lastName}` : "ผู้สอบไม่ระบุชื่อ";

  return (
    <div
      className="min-h-screen p-2 sm:p-4"
      style={{
        backgroundImage: "url(/picture/background_orange.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 mb-4">
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-gray-800">
                การเลือกใช้เทคนิคการให้คำปรึกษา
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                Question {questionNumber} out of {totalQuestions}
                {attemptCount > 0 && (
                  <span className="text-orange-500 ml-2">
                    (ครั้งที่ {attemptCount + 1})
                  </span>
                )}
              </p>
            </div>

            {/* Timer */}
            <div className="text-right">
              <div className="text-xs sm:text-sm text-gray-600 mb-1">Timer</div>
              <div className="w-24 sm:w-32 bg-gray-200 rounded-full h-2 mb-1">
                <div
                  className="bg-pink-500 h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${getProgressPercentage()}%` }}
                ></div>
              </div>
              <div className="text-xs text-gray-500">
                {formatTime(timeLeft)}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs sm:text-sm text-gray-600">
                ชื่อผู้สอบ: {displayName}
              </div>
              <div className="text-xs sm:text-sm text-blue-600 font-semibold">
                คะแนน: {totalScore}
              </div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-8">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-base sm:text-lg font-medium text-gray-800 mb-2">
              Question {questionNumber}
            </h2>
            <p className="text-gray-700 text-center leading-relaxed text-sm sm:text-base mb-4 sm:mb-6 whitespace-pre-line">
              {renderTextWithLineBreaks(questionData.title)}
            </p>

            {/* Video Component - show when we have a mapped video file */}
            {getVideoUrl(questionNumber) && (
              <div className="mb-6 sm:mb-8">
                <div className="w-full aspect-video bg-teal-500 rounded-lg flex items-center justify-center">
                  <video
                    ref={questionVideoRef}
                    className="w-full h-full rounded-lg"
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    style={{ backgroundColor: "#4a9b8e" }}
                    onEnded={() => {
                      if (onComplete) onComplete();
                    }}
                  >
                    <source
                      src={getVideoUrl(questionNumber)}
                      type="video/mp4"
                    />
                    <div className="text-white text-center">
                      <p>Your browser does not support the video tag.</p>
                      <p className="text-sm mt-2">
                        Please update your browser to view the video content.
                      </p>
                    </div>
                  </video>
                </div>
              </div>
            )}
          </div>

          {/* Answer Options */}
          <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
            {questionData.choices.map((choice) => (
              <label
                key={choice.choice_id}
                className={`flex items-center p-3 sm:p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 w-full text-sm sm:text-base ${
                  selectedAnswer === choice.choice_id.toString()
                    ? "border-pink-500 bg-pink-50"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="answer"
                  value={choice.choice_id}
                  checked={selectedAnswer === choice.choice_id.toString()}
                  onChange={() =>
                    handleAnswerSelect(
                      choice.choice_id.toString(),
                      choice.score
                    )
                  }
                  className="w-4 h-4 text-pink-500 border-gray-300 focus:ring-pink-500"
                />
                <span className="ml-2 sm:ml-3 text-gray-700 whitespace-pre-line">
                  {renderTextWithLineBreaks(choice.choice_text)}
                </span>
              </label>
            ))}
          </div>

          {/* Next Button */}
          <div className="text-center">
            <button
              onClick={handleNext}
              disabled={!selectedAnswer}
              className={`w-full sm:w-auto px-6 sm:px-8 py-3 rounded-lg font-medium transition-all duration-200 text-base sm:text-lg ${
                selectedAnswer
                  ? "bg-pink-500 hover:bg-pink-600 text-white shadow-sm hover:shadow-md"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              ต่อไป
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Question;
