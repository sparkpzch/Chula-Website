import React, { useState, useEffect, useCallback } from "react";
import { useAppSelector } from "../store/hooks";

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
}

const Question: React.FC<QuestionProps> = ({
  questionNumber = 1,
  totalQuestions = 10,
  onNext,
}) => {
  const { firstName, lastName } = useAppSelector((state) => state.user);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [selectedScore, setSelectedScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");
  const [totalScore, setTotalScore] = useState<number>(0);

  // Track failed questions globally to prevent scoring on retries
  const getFailedQuestions = useCallback((): Set<number> => {
    if (typeof window === "undefined") return new Set();
    const failed = sessionStorage.getItem("failedQuestions");
    return failed ? new Set(JSON.parse(failed)) : new Set();
  }, []);

  const addFailedQuestion = useCallback(
    (questionNum: number) => {
      if (typeof window === "undefined") return;
      const failed = getFailedQuestions();
      failed.add(questionNum);
      sessionStorage.setItem("failedQuestions", JSON.stringify([...failed]));
    },
    [getFailedQuestions]
  );

  const isQuestionFailed = useCallback(
    (questionNum: number): boolean => {
      return getFailedQuestions().has(questionNum);
    },
    [getFailedQuestions]
  );

  // Load score from localStorage on component mount
  useEffect(() => {
    // Check if this is a page refresh by looking for a session flag
    const isNewSession = !sessionStorage.getItem("gameSessionStarted");

    if (isNewSession) {
      // Reset score for new session (page refresh or new visit)
      localStorage.setItem("userScore", "0");
      sessionStorage.setItem("gameSessionStarted", "true");
      sessionStorage.setItem("failedQuestions", "[]"); // Reset failed questions
      setTotalScore(0);
    } else {
      // Load existing score for ongoing session
      const savedScore = localStorage.getItem("userScore");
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
        const response = await fetch(`/api/questions?id=${questionNumber}`);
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
    return (timeLeft / 300) * 100;
  };

  const updateScore = (scoreChange: number) => {
    const newScore = totalScore + scoreChange;
    setTotalScore(newScore);
    localStorage.setItem("userScore", newScore.toString());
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

    const isCorrect = isCorrectAnswer(selectedScore);
    const isFirstTry = attemptCount === 0;
    const hasFailedBefore = isQuestionFailed(questionNumber);

    setAttemptCount((prev) => prev + 1);

    if (isCorrect) {
      // Correct answer
      if (isFirstTry && !hasFailedBefore) {
        // First try and never failed before - award full points
        updateScore(selectedScore);
      }
      // If hasFailedBefore is true, don't award points even on correct answer

      // Call onNext immediately for correct answers
      if (onNext) {
        // Map choice_id to answer position (1, 2, 3) for flow logic
        const choiceIndex = questionData.choices.findIndex(
          (choice) => choice.choice_id.toString() === selectedAnswer
        );
        const answerPosition = (choiceIndex + 1).toString();

        onNext(
          answerPosition,
          hasFailedBefore ? 0 : selectedScore,
          true,
          isFirstTry
        );
      }
    } else {
      // Wrong answer - deduct 5 points and mark question as failed
      updateScore(-5);
      addFailedQuestion(questionNumber);
      setFeedbackMessage(`ผิด! คุณถูกหัก 5 คะแนน กรุณาลองใหม่`);
      setShowFeedback(true);

      // Call onNext for wrong answers to allow navigation to feedback screens
      setTimeout(() => {
        if (onNext) {
          // Map choice_id to answer position (1, 2, 3) for flow logic
          const choiceIndex = questionData.choices.findIndex(
            (choice) => choice.choice_id.toString() === selectedAnswer
          );
          const answerPosition = (choiceIndex + 1).toString();

          // Pass the wrong answer details to the flow handler
          onNext(answerPosition, -5, false, isFirstTry);
        } else {
          // Fallback: Reset for retry if no onNext handler
          setShowFeedback(false);
          setSelectedAnswer("");
          setSelectedScore(0);
        }
      }, 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-500"></div>
          <p className="mt-4 text-gray-600">Loading question...</p>
        </div>
      </div>
    );
  }

  if (error || !questionData) {
    return (
      <div className="min-h-screen bg-transparent p-4 flex items-center justify-center">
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

  // Show feedback overlay
  if (showFeedback) {
    return (
      <div className="min-h-screen bg-transparent p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center max-w-md">
          <div
            className={`text-2xl mb-4 ${
              isCorrectAnswer(selectedScore) ? "text-green-500" : "text-red-500"
            }`}
          >
            {isCorrectAnswer(selectedScore) ? "✓" : "✗"}
          </div>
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
    <div className="min-h-screen bg-transparent p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-semibold text-gray-800">
                Psychological Test
              </h1>
              <p className="text-sm text-gray-600">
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
              <div className="text-sm text-gray-600 mb-1">Timer</div>
              <div className="w-32 bg-gray-200 rounded-full h-2 mb-1">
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
              <div className="text-sm text-gray-600">
                ชื่อผู้สอบ: {displayName}
              </div>
              <div className="text-sm text-blue-600 font-semibold">
                คะแนน: {totalScore}
              </div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="mb-8">
            <h2 className="text-lg font-medium text-gray-800 mb-2">
              Question {questionNumber}
            </h2>
            <p className="text-gray-700 text-center leading-relaxed">
              {questionData.title}
            </p>
          </div>

          {/* Answer Options */}
          <div className="space-y-4 mb-8">
            {questionData.choices.map((choice) => (
              <label
                key={choice.choice_id}
                className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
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
                <span className="ml-3 text-gray-700">{choice.choice_text}</span>
              </label>
            ))}
          </div>

          {/* Next Button */}
          <div className="text-center">
            <button
              onClick={handleNext}
              disabled={!selectedAnswer}
              className={`px-8 py-3 rounded-lg font-medium transition-all duration-200 ${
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
