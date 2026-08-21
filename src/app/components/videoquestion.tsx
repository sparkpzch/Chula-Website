"use client";

// This is for question 11 only
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Play } from "lucide-react";
import type { 
  Choice, 
  QuestionData, 
  VideoData, 
  VideoQuestionProps 
} from "./types/videoquestion.types";
import { safeLocalStorage, safeSessionStorage } from "@/lib/storage";
import { VIDEOS } from "@/lib/video-config";

// Cache to store fetched question data
const questionCache = new Map<number, QuestionData>();

const VideoQuestion: React.FC<VideoQuestionProps> = ({
  questionId = 1,
  onChoiceSelect,
  onVideoClick,
  onComplete,
  className = "",
  showScores = true,
  customThumbnails = {},
}) => {
  // Helper function to render text with line breaks
  const renderTextWithLineBreaks = (text: string) => {
    return text.split('\\n').map((line, index, array) => (
      <React.Fragment key={index}>
        {line}
        {index < array.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingChoice, setProcessingChoice] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<number | null>(null);
  const [totalScore, setTotalScore] = useState<number>(0);
  const lastFetchedQuestionId = useRef<number | null>(null);
  const isFetchingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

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

  // Track failed questions globally to prevent scoring on retries
  const getFailedQuestions = useCallback((): Set<number> => {
    const failed = safeSessionStorage.getItem("failedQuestions");
    return failed ? new Set(JSON.parse(failed)) : new Set();
  }, []);

  const addFailedQuestion = useCallback((questionNum: number) => {
    const failed = getFailedQuestions();
    failed.add(questionNum);
    safeSessionStorage.setItem("failedQuestions", JSON.stringify([...failed]));
  }, [getFailedQuestions]);

  const isQuestionFailed = useCallback((questionNum: number): boolean => {
    return getFailedQuestions().has(questionNum);
  }, [getFailedQuestions]);

  const updateScore = useCallback((scoreChange: number) => {
    const newScore = totalScore + scoreChange;
    setTotalScore(newScore);
    safeLocalStorage.setItem("userScore", newScore.toString());
  }, [totalScore]);

  const getLocalVideoPath = (choiceId: number, fallback: string): string => {
    const localMap: { [key: number]: string } = {
      31: VIDEOS.game2.answer1_1,
      32: VIDEOS.game2.answer1_2,
      33: VIDEOS.game2.answer1_3,
    };
    return localMap[choiceId] || fallback;
  };

  const fetchQuestionData = useCallback(async () => {
    // Check cache first
    const cachedData = questionCache.get(questionId);
    if (cachedData && lastFetchedQuestionId.current === questionId) {
      console.log(`Using cached data for question ${questionId}`);
      setQuestionData(cachedData);
      const videoData: VideoData[] = cachedData.choices.map((choice) => {
        const videoUrl = getLocalVideoPath(choice.choice_id, choice.choice_text);
        return {
          id: choice.choice_id,
          title: getChoiceLabel(choice.choice_id), // Use simplified choice label
          thumbnail: customThumbnails[choice.choice_id] || videoUrl, // Use video URL as thumbnail
          videoUrl,
          duration: `${Math.floor(Math.random() * 5) + 2}:${String(
            Math.floor(Math.random() * 60)
          ).padStart(2, "0")}`,
          choice_id: choice.choice_id,
          score: choice.score,
        };
      });
      setVideos(videoData);
      setLoading(false);
      return;
    }

    // Prevent duplicate API calls for the same question
    if (
      isFetchingRef.current || 
      lastFetchedQuestionId.current === questionId
    ) {
      console.log(`Skipping fetch for question ${questionId} - already fetched or in progress`);
      return;
    }

    // If there's an existing fetch promise for this question, return it
    if (fetchPromiseRef.current) {
      console.log(`Returning existing promise for question ${questionId}`);
      return fetchPromiseRef.current;
    }

    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const fetchPromise = (async () => {
      try {
        isFetchingRef.current = true;
        setLoading(true);
        setError(null);
        
        console.log(`Fetching question data for question ${questionId}`);
        
        const response = await fetch(`/api/questions?id=${questionId}`, {
          signal: abortController.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch question data");
        }

        const data: QuestionData = await response.json();
        
        // Check if component is still mounted and this is still the current request
        if (abortController.signal.aborted) {
          return;
        }
        
        // Cache the data
        questionCache.set(questionId, data);
        
        setQuestionData(data);
        lastFetchedQuestionId.current = questionId;

        // Transform choices into video data
        const videoData: VideoData[] = data.choices.map((choice) => {
          const videoUrl = getLocalVideoPath(choice.choice_id, choice.choice_text);
          return {
            id: choice.choice_id,
            title: getChoiceLabel(choice.choice_id), // Use simplified choice label
            thumbnail: customThumbnails[choice.choice_id] || videoUrl, // Use video URL as thumbnail
            videoUrl,
            duration: `${Math.floor(Math.random() * 5) + 2}:${String(
              Math.floor(Math.random() * 60)
            ).padStart(2, "0")}`,
            choice_id: choice.choice_id,
            score: choice.score,
          };
        });

        setVideos(videoData);
        console.log(`Successfully fetched question data for question ${questionId}`);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          console.log(`Fetch aborted for question ${questionId}`);
          return;
        }
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error(`Error fetching question ${questionId}:`, err);
      } finally {
        setLoading(false);
        isFetchingRef.current = false;
        fetchPromiseRef.current = null;
        if (abortControllerRef.current === abortController) {
          abortControllerRef.current = null;
        }
      }
    })();

    fetchPromiseRef.current = fetchPromise;
    return fetchPromise;
  }, [questionId, customThumbnails]);

  useEffect(() => {
    // Only fetch if questionId has changed and we're not already loading
    if (lastFetchedQuestionId.current !== questionId && !isFetchingRef.current) {
      fetchQuestionData();
    }
  }, [questionId, fetchQuestionData]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      // Cancel any pending requests when component unmounts or questionId changes
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      fetchPromiseRef.current = null;
    };
  }, [questionId]);

  // Auto-play both videos when videos are loaded
  useEffect(() => {
    if (videos.length > 0) {
      videos.forEach((_, idx) => {
        const videoEl = videoRefs.current[idx];
        if (videoEl) {
          // Try to play the video, ignore errors (e.g., browser autoplay restrictions)
          videoEl.play().catch(() => {});
        }
      });
      setPlayingVideo(null); // Reset playingVideo state
    }
  }, [videos]);

  const handleVideoClick = useCallback((videoIndex: number) => {
    const video = videos[videoIndex];
    const videoElement = videoRefs.current[videoIndex];
    
    // Toggle video playback
    if (videoElement) {
      if (playingVideo === videoIndex && !videoElement.paused) {
        videoElement.pause();
        setPlayingVideo(null);
      } else {
        // Pause any currently playing video
        videoRefs.current.forEach((ref, index) => {
          if (ref && index !== videoIndex && !ref.paused) {
            ref.pause();
          }
        });
        
        videoElement.play();
        setPlayingVideo(videoIndex);
      }
    }
    
    // Call custom onClick handler if provided
    if (onVideoClick) {
      onVideoClick(video, videoIndex);
    }
    
    console.log(
      `clicked video_${videoIndex}, choice_id: ${video.choice_id}, score: ${video.score}`
    );
  }, [videos, onVideoClick, playingVideo]);

  const handleChoiceSelect = useCallback(async (videoIndex: number) => {
    // Prevent multiple choice selections
    if (processingChoice) return;

    const video = videos[videoIndex];
    const choice: Choice = {
      choice_id: video.choice_id,
      choice_text: video.videoUrl, // Use the video URL as choice_text since that's what's stored in DB
      score: video.score,
    };
    
    console.log(
      `chose video_${videoIndex}, choice_id: ${video.choice_id}, score: ${video.score}`
    );

    // Check if this question has been failed before
    const hasFailedBefore = isQuestionFailed(questionId);
    const isCorrectAnswer = choice.score > 0;
    
    if (isCorrectAnswer && !hasFailedBefore) {
      // Only award points if this is correct and never failed before
      updateScore(choice.score);
    } else if (!isCorrectAnswer) {
      // Wrong answer - deduct points and mark as failed
      updateScore(-5);
      addFailedQuestion(questionId);
    }
    // If hasFailedBefore is true and answer is correct, don't award points

    setProcessingChoice(true);

    // Call custom choice handler if provided
    if (onChoiceSelect && questionData) {
      // Pass the actual score awarded (0 if failed before, otherwise original score)
      const scoreAwarded = (isCorrectAnswer && hasFailedBefore) ? 0 : choice.score;
      const modifiedChoice = { ...choice, score: scoreAwarded };
      onChoiceSelect(modifiedChoice, questionData.question_id);
      setProcessingChoice(false);
      return;
    }

    // Default behavior: submit to API
    try {
      const response = await fetch("/api/submit-choice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          choice_id: video.choice_id,
          question_id: questionData?.question_id,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        console.log("Choice submitted successfully:", result);
      } else {
        console.error("Failed to submit choice:", result);
      }
    } catch (error) {
      console.error("Error submitting choice:", error);
    } finally {
      setProcessingChoice(false);
    }
  }, [videos, onChoiceSelect, questionData, processingChoice, updateScore, questionId, isQuestionFailed, addFailedQuestion]);

  // Helper function to get simplified choice label
  const getChoiceLabel = (choiceId: number): string => {
    const choiceMap: { [key: number]: string } = {
      31: "Choice 1",
      32: "Choice 2", 
      33: "Choice 3"
    };
    return choiceMap[choiceId] || `Choice ${choiceId}`;
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading videos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  if (!questionData || videos.length === 0 || questionData.question_id !== questionId) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">
          {loading ? "Loading videos..." : "No videos available"}
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen bg-gray-100 p-2 md:p-4 flex flex-col ${className}`}>
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
        <h1 className="text-xl md:text-3xl font-bold text-gray-800 mb-4 text-center whitespace-pre-line">
          {renderTextWithLineBreaks(questionData.title)}
        </h1>

        {/* Video Grid - Only 2 choices, horizontal layout */}
        <div className="flex flex-row gap-2 md:gap-4 w-full h-full">
          {videos.slice(0, 2).map((video, index) => (
            <div
              key={video.id}
              className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition-transform hover:scale-105 hover:shadow-lg flex flex-col flex-1"
              style={{ minWidth: 0 }}
              onClick={() => handleVideoClick(index)}
            >
              <div className="relative flex-1 flex flex-col">
                <div className="relative flex-1">
                  <video
                    ref={(el) => {
                      if (videoRefs.current) {
                        videoRefs.current[index] = el;
                      }
                    }}
                    src={video.videoUrl}
                    className="w-full h-full object-cover"
                    preload="metadata"
                    onEnded={() => {
                      setPlayingVideo(null);
                      if (onComplete) onComplete();
                    }}
                  />
                  {playingVideo !== index && (
                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <Play className="text-white w-8 h-8 md:w-12 md:h-12" />
                    </div>
                  )}
                </div>
                {/* Text under video */}
                <div className="flex items-center justify-center py-2 text-gray-600 text-sm md:text-base font-medium">
                  กดเพื่อดูวิดีโอ
                </div>
              </div>

              <div className="p-2 md:p-4">
                <h3 className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                  {video.title}
                </h3>
                {showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    {getChoiceLabel(video.choice_id)} (Score: {video.score})
                  </p>
                )}
                {!showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    {getChoiceLabel(video.choice_id)}
                  </p>
                )}
                <button
                  className={`w-full font-medium py-2 px-4 rounded transition-colors ${
                    processingChoice 
                      ? 'bg-gray-400 cursor-not-allowed text-white' 
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                  disabled={processingChoice}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleChoiceSelect(index);
                  }}
                >
                  {processingChoice ? 'Processing...' : 'Choose'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(VideoQuestion);
