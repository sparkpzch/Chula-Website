"use client";

import React from "react";

interface PortraitWarningOverlayProps {
  isVisible: boolean;
  animationType?: "rotate" | "pulse";
  title?: string;
  message?: string;
  icon?: string;
}

const PortraitWarningOverlay: React.FC<PortraitWarningOverlayProps> = ({
  isVisible,
  animationType = "rotate",
  title = "Please rotate your device",
  message = "This content is optimized for landscape mode",
  icon = "📱",
}) => {
  if (!isVisible) return null;

  return (
    <div className="portrait-overlay">
      <div className="portrait-message">
        <div className={`rotate-icon ${animationType}`}>
          {animationType === "rotate" ? icon : `${icon} ↻`}
        </div>
        <h3>{title}</h3>
        <p>{message}</p>
      </div>

      <style jsx>{`
        .portrait-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }

        .portrait-message {
          text-align: center;
          color: white;
          padding: 40px;
        }

        .rotate-icon {
          font-size: 4rem;
          margin-bottom: 20px;
          display: inline-block;
        }

        .rotate-icon.rotate {
          animation: rotatePhone 2s ease-in-out infinite;
        }

        .rotate-icon.pulse {
          animation: pulse 2s infinite;
        }

        .portrait-message h3 {
          font-size: 1.5rem;
          margin-bottom: 10px;
          font-weight: bold;
        }

        .portrait-message p {
          font-size: 1rem;
          opacity: 0.8;
        }

        @keyframes rotatePhone {
          0% {
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(90deg);
          }
          75% {
            transform: rotate(90deg);
          }
          100% {
            transform: rotate(0deg);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
};

export default PortraitWarningOverlay;
