"use client";

import React, { useState, useEffect } from "react";
import Introduction from "../Introduction/introduction";
import PortraitWarningOverlay from "../components/PortraitWarningOverlay";
import { useOrientation } from "../hooks/useOrientation";
import { safeLocalStorage, safeSessionStorage } from "@/lib/storage";

const Mapping = () => {
  const [showIntroduction, setShowIntroduction] = useState(false);
  const { isPortrait } = useOrientation();

  // Reset score when mapping component mounts (start of game flow)
  useEffect(() => {
    safeLocalStorage.setItem("userScore", "0");
    safeSessionStorage.setItem("gameSessionStarted", "true");
  }, []);

  const handleSkip = () => {
    setShowIntroduction(true);
  };

  if (showIntroduction) {
    return <Introduction />;
  }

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
        className={`mapping-container relative ${
          isPortrait ? "hidden-content" : ""
        }`}
        style={{
          backgroundImage: 'url("/picture/mapping.png")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          minHeight: "100vh",
          width: "100%",
        }}
      >
        <style jsx>{`
          .mapping-container {
            width: 100vw;
            height: 100vh;
            overflow: hidden;
          }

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
            .mapping-container {
              width: 100vw;
              height: 100vh;
            }
          }
        `}</style>

        {/* Your mapping content goes here */}
        <div className="content">{/* Add your component content */}</div>

        {/* Skip Button */}
        <button
          onClick={handleSkip}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
        >
          Next
        </button>
      </div>
    </>
  );
};

export default Mapping;
