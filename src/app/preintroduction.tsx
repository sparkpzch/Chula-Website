"use client";

import React from "react";

type Props = {
  onNext: () => void;
  onBack?: () => void;
};

export default function Preintroduction({ onNext, onBack }: Props) {
  const [tosAccepted, setTosAccepted] = React.useState(false);
  const [privacyAccepted, setPrivacyAccepted] = React.useState(false);

  const canProceed = tosAccepted && privacyAccepted;

  return (
    <div
      className="relative min-h-screen w-full font-['Noto_Sans_Thai']"
      style={{
        backgroundImage: "url('/picture/background_orange.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="relative z-10 min-h-screen overflow-y-auto">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center" style={{ color: "#1F6761FF" }}>
              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 font-['Noto_Sans_Thai']">
                  BlankPage
                </h1>
                <div
                  className="font-['Noto_Sans_Thai'] text-xs sm:text-sm max-w-full mx-auto p-4 sm:p-6 mb-4 rounded-lg overflow-y-auto max-h-64 sm:max-h-80 lg:max-h-96"
                  style={{ backgroundColor: "#F2D4CC" }}
                >
                  <p className="text-left leading-relaxed">
                    {/* Condensed version of the TOS to keep the component focused */}
                    รอเอางานมาใส่
                  </p>
                </div>

                <div className="flex items-center justify-center mb-6">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative mr-3 h-4 w-4 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={tosAccepted}
                        onChange={(e) => setTosAccepted(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`h-4 w-4 rounded border ${
                          tosAccepted
                            ? "bg-teal-600 border-teal-600"
                            : "bg-white border-gray-300"
                        }`}
                      />
                    </div>
                    <span
                      className="text-xs sm:text-sm text-left font-['Noto_Sans_Thai']"
                      style={{ color: "#619b96" }}
                    >
                      ฉันได้อ่านและยอมรับข้อกำหนดและเงื่อนไขการใช้งาน
                    </span>
                  </label>
                </div>
              </div>

              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 font-['Noto_Sans_Thai']">
                  Privacy Policy
                </h1>
                <div
                  className="font-['Noto_Sans_Thai'] text-xs sm:text-sm max-w-full mx-auto p-4 sm:p-6 mb-4 rounded-lg overflow-y-auto max-h-64 sm:max-h-80 lg:max-h-96"
                  style={{ backgroundColor: "#F2D4CC" }}
                >
                  <p className="text-left leading-relaxed">
                    {/* Condensed privacy policy */}
                    เราเก็บข้อมูลเพื่อแสดงผลคะแนนและจัดอันดับผู้เล่นเท่านั้น
                  </p>
                </div>

                <div className="flex items-center justify-center mb-8">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative mr-3 h-4 w-4 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`h-4 w-4 rounded border ${
                          privacyAccepted
                            ? "bg-teal-600 border-teal-600"
                            : "bg-white border-gray-300"
                        }`}
                      />
                    </div>
                    <span
                      className="text-xs sm:text-sm text-left font-['Noto_Sans_Thai']"
                      style={{ color: "#619b96" }}
                    >
                      ฉันได้อ่านและยอมรับนโยบายความเป็นส่วนตัว
                    </span>
                  </label>
                </div>
              </div>

              <div className="pb-8">
                {canProceed ? (
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={() => onNext()}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 sm:py-3 sm:px-8 rounded-lg transition-colors duration-200 shadow-lg text-sm sm:text-base font-['Noto_Sans_Thai']"
                    >
                      ดำเนินการต่อ
                    </button>
                    {onBack && (
                      <button
                        onClick={() => onBack()}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-colors duration-200 text-sm sm:text-base"
                      >
                        กลับ
                      </button>
                    )}
                  </div>
                ) : (
                  <div
                    className="text-xs sm:text-sm max-w-md mx-auto font-['Noto_Sans_Thai']"
                    style={{ color: "#619b96" }}
                  >
                    กรุณายอมรับข้อกำหนดและนโยบายความเป็นส่วนตัวเพื่อดำเนินการต่อ
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
