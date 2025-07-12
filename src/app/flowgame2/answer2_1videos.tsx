import { useOrientation } from "../hooks/useOrientation";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";
import FBGame2_1_V3 from "./fbgame2_1_v3";
import FBGame2_1_V2 from "./fbgame2_1_v2";

const questionTitle = "กรุณาเลือกวิดีโอที่ถูกต้อง";
const videoChoices = [
  {
    id: 31,
    url:
      "https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044897/Answer_1.1_vqcmjb.mp4",
    score: 10,
  },
  {
    id: 32,
    url:
      "https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044896/Answer_1.2_fuinhv.mp4",
    score: -5,
  },
  {
    id: 33,
    url:
      "https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044898/Answer_1.3_uyasmj.mp4",
    score: -5,
  },
];

interface VideoGridPageProps {
  onVideoChoice?: (videoIndex: number, score: number) => void;
  canScore?: boolean;
}

import { useAppSelector } from "../store/hooks";

const VideoGridPage: React.FC<VideoGridPageProps> = ({
  onVideoChoice,
  canScore = true,
}) => {
  const { isPortrait } = useOrientation({ lockToLandscape: false });
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
  const [showFBGame2_1_V2, setShowFBGame2_1_V2] = useState(false);
  const [showFBGame2_1_V3, setShowFBGame2_1_V3] = useState(false);
  const [isRetry, setIsRetry] = useState(false);
  const [, setCurrentScore] = useState<number>(() => {
    if (typeof window !== "undefined") {
      return Number(localStorage.getItem("userScore")) || 0;
    }
    return 0;
  });
  const { email } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (!showFBGame2_1_V2 && !showFBGame2_1_V3) {
      videoChoices.forEach((_, index) => {
        const videoElement = document.getElementById(
          `video-${index}`
        ) as HTMLVideoElement | null;
        if (videoElement) {
          videoElement.play().catch(() => {});
        }
      });
    }
  }, [showFBGame2_1_V2, showFBGame2_1_V3]);

  // Show overlay if not portrait on mobile, but do not block hooks or rest of page
  const showPortraitOverlay = isMobile && !isPortrait;

  // Save score to database
  const saveScoreToDatabase = async (score: number) => {
    if (!email) return;
    try {
      await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, score }),
      });
    } catch (error) {
      console.error("Failed to save score to database", error);
    }
  };

  const handleVideoClick = async (videoIndex: number) => {
    const selected = videoChoices[videoIndex];
    // Play the video on click
    const videoElement = document.getElementById(
      `video-${videoIndex}`
    ) as HTMLVideoElement | null;
    if (videoElement) {
      videoElement.play();
    }
    // Call parent callback for navigation/logic
    if (onVideoChoice) {
      onVideoChoice(videoIndex, selected.score);
    }
    let updatedScore = Number(localStorage.getItem("userScore")) || 0;
    // Only allow scoring if canScore is true and correct video, and not retry
    if (canScore && selected.score === 10 && !isRetry) {
      updatedScore = updatedScore + selected.score;
      localStorage.setItem("userScore", String(updatedScore));
      setCurrentScore(updatedScore);
      // Save to database
      await saveScoreToDatabase(updatedScore);
    } else {
      // If wrong answer (video 2 or 3), subtract 5 score and set retry flag
      if ((videoIndex === 1 || videoIndex === 2) && !isRetry) {
        updatedScore = updatedScore - 5;
        localStorage.setItem("userScore", String(updatedScore));
        setIsRetry(true);
        setCurrentScore(updatedScore);
        // Optionally, you can also update DB for penalty if needed
        // await saveScoreToDatabase(updatedScore);
      }
    }
    // If video 2 (index 1), show FBGame2_1_V2; if video 3 (index 2), show FBGame2_1_V3
    if (videoIndex === 1) {
      setShowFBGame2_1_V2(true);
    } else if (videoIndex === 2) {
      setShowFBGame2_1_V3(true);
    }
    console.log(`clicked video_${videoIndex}`);
  };

  // Handler for skip in FBGame2_1_V2: go back to answer2_1videos (reset retry state)
  const handleSkipFBGame2_1_V2 = () => {
    setShowFBGame2_1_V2(false);
  };
  // Handler for skip in FBGame2_1_V3: go back to answer2_1videos (reset retry state)
  const handleSkipFBGame2_1_V3 = () => {
    setShowFBGame2_1_V3(false);
  };

  if (showFBGame2_1_V2) {
    return <FBGame2_1_V2 onSkip={handleSkipFBGame2_1_V2} />;
  }
  if (showFBGame2_1_V3) {
    return <FBGame2_1_V3 onSkip={handleSkipFBGame2_1_V3} />;
  }

  return (
    <>
      <PortraitWarningOverlay
        isVisible={showPortraitOverlay}
        animationType="rotate"
        title="กรุณาหมุนหน้าจอเป็นแนวตั้ง"
        message="หน้านี้รองรับเฉพาะแนวตั้งเท่านั้น"
        icon="📱"
      />
      <div className="h-screen bg-gray-100 p-2 md:p-4 flex flex-col">
        <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
          <h1 className="text-xl md:text-3xl font-bold text-gray-800 mb-4 text-center">
            {questionTitle}
          </h1>
          {!canScore && (
            <div className="text-center text-red-600 font-semibold mb-2">
              คุณจะไม่ได้คะแนนในครั้งนี้
            </div>
          )}
          <div
            className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-6"
            style={{ minHeight: 0 }}
          >
            {/* First two videos */}
            {videoChoices.slice(0, 2).map((video, index) => (
              <div
                key={video.id}
                className="bg-white rounded-lg shadow-md overflow-hidden transform transition-transform hover:scale-105 hover:shadow-lg flex flex-col"
                style={{ minHeight: 0 }}
              >
                <div
                  className="relative flex-1 flex items-center justify-center"
                  style={{ minHeight: 0 }}
                >
                  <video
                    id={`video-${index}`}
                    src={video.url}
                    controls
                    autoPlay
                    className="w-full h-full object-contain max-h-[40vh] md:max-h-[45vh] lg:max-h-[48vh]"
                    muted
                    style={{ background: "#000" }}
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                    <Play className="text-white w-8 h-8 md:w-12 md:h-12" />
                  </div>
                  {/* เลือก button overlay */}
                  <button
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow font-semibold text-base md:text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 z-10"
                    style={{ minWidth: 90 }}
                    onClick={() => handleVideoClick(index)}
                  >
                    เลือก
                  </button>
                </div>

                <div className="p-2 md:p-4">
                  <h3 className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                    วิดีโอ {index + 1}
                  </h3>
                </div>
              </div>
            ))}

            {/* Third video spanning both columns on desktop */}
            <div
              className="bg-white rounded-lg shadow-md overflow-hidden transform transition-transform hover:scale-105 hover:shadow-lg flex flex-col md:col-span-2"
              style={{ minHeight: 0 }}
            >
              <div
                className="relative flex-1 flex items-center justify-center"
                style={{ minHeight: 0 }}
              >
                <video
                  id="video-2"
                  src={videoChoices[2].url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain max-h-[40vh] md:max-h-[48vh] lg:max-h-[52vh]"
                  muted
                  style={{ background: "#000" }}
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                  <Play className="text-white w-8 h-8 md:w-12 md:h-12" />
                </div>
                {/* เลือก button overlay */}
                <button
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow font-semibold text-base md:text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 z-10"
                  style={{ minWidth: 90 }}
                  onClick={() => handleVideoClick(2)}
                >
                  เลือก
                </button>
              </div>

              <div className="p-2 md:p-4">
                <h3 className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                  วิดีโอ 3
                </h3>
                {/* Removed score text */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VideoGridPage;
