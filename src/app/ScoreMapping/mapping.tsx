"use client";

import React, { useState } from "react";
import Introduction from "../Introduction/introduction";

const Mapping = () => {
  const [showIntroduction, setShowIntroduction] = useState(false);

  const handleSkip = () => {
    // Show introduction component without changing URL
    setShowIntroduction(true);
  };

  if (showIntroduction) {
    return <Introduction />;
  }

  return (
    <div
      className="mapping-container relative"
      style={{
        backgroundImage: 'url("/picture/mapping.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      {/* Your mapping content goes here */}
      <div className="content">{/* Add your component content */}</div>

      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute bottom-8 right-8 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-opacity duration-300 z-10"
      >
        Skip
      </button>
    </div>
  );
};

export default Mapping;
