import React, { useState, useEffect, useCallback } from "react";
import { Play } from "lucide-react";
import Image from "next/image";
import type { 
  Choice, 
  QuestionData, 
  VideoData, 
  VideoQuestionProps 
} from "./types/videoquestion.types";

const VideoQuestion: React.FC<VideoQuestionProps> = ({
  questionId = 1,
  onChoiceSelect,
  onVideoClick,
  className = "",
  showScores = true,
  customThumbnails = {},
}) => {
  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestionData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/questions?id=${questionId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch question data");
      }

      const data: QuestionData = await response.json();
      setQuestionData(data);

      // Transform choices into video data
      const videoData: VideoData[] = data.choices.map((choice) => ({
        id: choice.choice_id,
        title: choice.choice_text,
        thumbnail: customThumbnails[choice.choice_id] || `https://picsum.photos/400/225?random=${choice.choice_id}`,
        duration: `${Math.floor(Math.random() * 5) + 2}:${String(
          Math.floor(Math.random() * 60)
        ).padStart(2, "0")}`,
        choice_id: choice.choice_id,
        score: choice.score,
      }));

      setVideos(videoData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [questionId, customThumbnails]);

  useEffect(() => {
    fetchQuestionData();
  }, [fetchQuestionData]);

  const handleVideoClick = (videoIndex: number) => {
    const video = videos[videoIndex];
    
    // Call custom onClick handler if provided
    if (onVideoClick) {
      onVideoClick(video, videoIndex);
    }
    
    console.log(
      `clicked video_${videoIndex}, choice_id: ${video.choice_id}, score: ${video.score}`
    );
  };

  const handleChoiceSelect = async (videoIndex: number) => {
    const video = videos[videoIndex];
    const choice: Choice = {
      choice_id: video.choice_id,
      choice_text: video.title,
      score: video.score,
    };
    
    console.log(
      `chose video_${videoIndex}, choice_id: ${video.choice_id}, score: ${video.score}`
    );

    // Call custom choice handler if provided
    if (onChoiceSelect && questionData) {
      onChoiceSelect(choice, questionData.question_id);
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
    }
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

  if (!questionData || videos.length === 0) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">No videos available</div>
      </div>
    );
  }

  return (
    <div className={`h-screen bg-gray-100 p-2 md:p-4 flex flex-col ${className}`}>
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
        <h1 className="text-xl md:text-3xl font-bold text-gray-800 mb-4 text-center">
          {questionData.title}
        </h1>

        {/* Video Grid - Dynamic based on database choices */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
          {/* First two videos */}
          {videos.slice(0, 2).map((video, index) => (
            <div
              key={video.id}
              className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition-transform hover:scale-105 hover:shadow-lg flex flex-col"
              onClick={() => handleVideoClick(index)}
            >
              <div className="relative flex-1">
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  width={400}
                  height={225}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Play className="text-white w-8 h-8 md:w-12 md:h-12" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {video.duration}
                </div>
              </div>

              <div className="p-2 md:p-4">
                <h3 className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                  {video.title}
                </h3>
                {showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    Choice {index + 1} (Score: {video.score})
                  </p>
                )}
                {!showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    Choice {index + 1}
                  </p>
                )}
                <button
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleChoiceSelect(index);
                  }}
                >
                  Choose
                </button>
              </div>
            </div>
          ))}

          {/* Third video spanning both columns on desktop (if exists) */}
          {videos.length > 2 && (
            <div
              className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition-transform hover:scale-105 hover:shadow-lg flex flex-col md:col-span-2"
              onClick={() => handleVideoClick(2)}
            >
              <div className="relative flex-1">
                <Image
                  src={videos[2].thumbnail}
                  alt={videos[2].title}
                  width={400}
                  height={225}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Play className="text-white w-8 h-8 md:w-12 md:h-12" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {videos[2].duration}
                </div>
              </div>

              <div className="p-2 md:p-4">
                <h3 className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                  {videos[2].title}
                </h3>
                {showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    Choice 3 (Score: {videos[2].score})
                  </p>
                )}
                {!showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    Choice 3
                  </p>
                )}
                <button
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleChoiceSelect(2);
                  }}
                >
                  Choose
                </button>
              </div>
            </div>
          )}

          {/* Additional videos if more than 3 choices */}
          {videos.slice(3).map((video, index) => (
            <div
              key={video.id}
              className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition-transform hover:scale-105 hover:shadow-lg flex flex-col"
              onClick={() => handleVideoClick(index + 3)}
            >
              <div className="relative flex-1">
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  width={400}
                  height={225}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Play className="text-white w-8 h-8 md:w-12 md:h-12" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {video.duration}
                </div>
              </div>

              <div className="p-2 md:p-4">
                <h3 className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                  {video.title}
                </h3>
                {showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    Choice {index + 4} (Score: {video.score})
                  </p>
                )}
                {!showScores && (
                  <p className="text-xs md:text-sm text-gray-600 mb-2">
                    Choice {index + 4}
                  </p>
                )}
                <button
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleChoiceSelect(index + 3);
                  }}
                >
                  Choose
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VideoQuestion;
