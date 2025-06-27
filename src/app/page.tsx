"use client";

import { useState } from "react";
import Login from "./Login/login";

export default function Home() {
  const [showLogin, setShowLogin] = useState(false);

  const handleClick = () => {
    setShowLogin(true);
  };

  if (showLogin) {
    return <Login />;
  }

  return (
    <div
      className="relative w-screen h-screen overflow-hidden cursor-pointer"
      onClick={handleClick}
    >
      {/* Background Video */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      >
        <source src="/Video/TOS.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div className="absolute inset-0 bg-black/30"></div>

      {/* Content overlay */}
      <div className="relative z-10 flex items-center justify-center h-full">
        <div className="text-center text-white">
          <h1 className="text-4xl font-bold mb-4">
            Waiting for Terms of Services
          </h1>
          <p className="text-lg">Click anywhere to continue</p>
        </div>
      </div>
    </div>
  );
}
