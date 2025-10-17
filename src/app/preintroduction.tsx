"use client";

import React from "react";
import Image from "next/image";

type Props = {
  onNext: () => void;
  onBack?: () => void;
};

export default function Preintroduction({ onNext, onBack }: Props) {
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
                <div className="flex justify-center mb-4">
                  <Image
                    src="/picture/logos/Section.png"
                    alt="คำแนะนำในการเล่นเกม"
                    width={600}
                    height={140}
                    className="w-auto h-auto max-w-full"
                    unoptimized
                  />
                </div>
                <div className="space-y-15 max-w-4xl mx-auto mb-12 md:mb-16">
                  {/* Item 1 */}
                  <div className="flex flex-col items-center text-center">
                    <Image
                      src="/picture/logos/1.png"
                      alt="Internet Icon"
                      width={80}
                      height={80}
                      className="w-16 h-16 sm:w-20 sm:h-20 mb-2"
                      unoptimized
                    />
                    <p className="text-sm sm:text-base lg:text-lg leading-snug font-bold">
                      1. ท่านควรใช้สัญญาณอินเทอร์เน็ตที่มีความเร็วอย่างตํ่า 5-10
                      Mbps
                      <br />
                      เพื่อให้ท่านสามารถเล่นเกมได้อย่างลื่นไหล
                    </p>
                  </div>
                  {/* Item 2 */}
                  <div className="flex flex-col items-center text-center">
                    <Image
                      src="/picture/logos/2.png"
                      alt="Video Icon"
                      width={80}
                      height={80}
                      className="w-16 h-16 sm:w-20 sm:h-20 mb-2"
                      unoptimized
                    />
                    <p className="text-sm sm:text-base lg:text-lg leading-snug font-bold">
                      2. หากวิดีโอในเเต่ละข้อไม่เล่นโปรดรอประมาณ 5 วินาที - 2
                      นาที
                      <br />
                      หรืออาจมากกว่านั้นขึ้นอยู่กับคุณภาพอุปกรณ์เเละสัญญาอินเทอร์เน็ตของท่าน
                      <br />
                      กรุณาอย่าพึ่งออกจากเกมหรือรีโหลดหน้าเว็บไซต์ใหม่
                      <br />
                      จะทําให้ท่านต้องเริ่มล็อคอินเเละเล่นเกมใหม่ทันที
                    </p>
                  </div>
                  {/* Item 3 */}
                  <div className="flex flex-col items-center text-center">
                    <Image
                      src="/picture/logos/3.png"
                      alt="Mobile Icon"
                      width={80}
                      height={80}
                      className="w-16 h-16 sm:w-20 sm:h-20 mb-2"
                      unoptimized
                    />
                    <p className="text-sm sm:text-base lg:text-lg leading-snug font-bold">
                      3. หากเล่นผ่านโทรศัพท์มือถือท่านจําเป็นต้องเล่นเป็นเเนวนอน
                      <br />
                      เนื่องจากตัวเกมมีรูปเเบบวิดีโอที่เป็นเเนวนอนในเเต่ละข้อ
                      <br />
                      เพื่อให้ท่านสามารถดูรายละเอียดในตัววิดีโอได้อย่างครบถ้วน
                    </p>
                  </div>
                  {/* Item 4 */}
                  <div className="flex flex-col items-center text-center">
                    <Image
                      src="/picture/logos/4.png"
                      alt="Game Icon"
                      width={80}
                      height={80}
                      className="w-16 h-16 sm:w-20 sm:h-20 mb-2"
                      unoptimized
                    />
                    <p className="text-sm sm:text-base lg:text-lg leading-snug font-bold">
                      4. ท่านต้องเล่นให้จบเกมทั้ง 2 เกม
                      <br />
                      จึงจะมีการการบันทึกคะแนนผลรวมในระบบและคะแนนรวมที่ได้จะแสดงในตารางจัดลำดับคะแนนในส่วนสุดท้ายของเกม
                    </p>
                  </div>
                </div>
              </div>

              <div className="pb-8">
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
