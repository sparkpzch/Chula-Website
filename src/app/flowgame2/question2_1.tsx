"use client";

import React, { useState } from "react";
import VideoGridPage from "./answer2_1videos";
import FBGame2_1_V2 from "./fbgame2_1_v2";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";

interface Question2_1Props {
  onComplete?: () => void;
  onNavigateToNextQuestion?: () => void;
  onNavigateToQuestion?: () => void;
}

type ViewState = "question" | "answer" | "feedback";

const Question2_1: React.FC<Question2_1Props> = ({
  onComplete,
  onNavigateToNextQuestion,
  onNavigateToQuestion,
}) => {
  const { isPortrait } = useOrientation();
  const [view, setView] = useState<ViewState>("question");
  const [canScore, setCanScore] = useState(true);

  // When user skips the question video, show answer grid
  const handleSkip = () => {
    setView("answer");
  };

  // When question video ends, go to next question (if needed)
  const handleVideoEnd = () => {
    if (onNavigateToQuestion) {
      onNavigateToQuestion();
    } else if (onNavigateToNextQuestion) {
      onNavigateToNextQuestion();
    } else if (onComplete) {
      onComplete();
    }
  };

  // When user chooses a video in answer grid
  const handleVideoChoice = (videoIndex: number) => {
    if (videoIndex === 1) {
      setView("feedback");
    }
  };

  // After feedback, return to answer grid, but do not allow scoring again
  const handleFeedbackSkip = () => {
    setCanScore(false);
    setView("answer");
  };

  // Render logic
  if (view === "answer") {
    return (
      <VideoGridPage onVideoChoice={handleVideoChoice} canScore={canScore} />
    );
  }
  if (view === "feedback") {
    return <FBGame2_1_V2 onSkip={handleFeedbackSkip} />;
  }

  // Default: show question video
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
          className="absolute top-0 left-0 w-full h-full object-cover"
          autoPlay
          playsInline
          onEnded={handleVideoEnd}
        >
          <source
            src="https://res.cloudinary.com/dirmb9zsf/video/upload/v1751044879/Question_2.1_mmdxv0.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>

        {/* Skip Button */}
        <button
          onClick={handleSkip}
          className="absolute bottom-8 right-8 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
        >
          Skip
        </button>
      </div>
    </>
  );
};

export default Question2_1;
