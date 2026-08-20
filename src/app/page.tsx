"use client";

import { useState } from "react";
import Image from "next/image";
import Login from "./Login/login";
import Preintroduction from "./preintroduction";

export default function Home() {
  const [showLogin, setShowLogin] = useState(false);
  const [tosAccepted, setTosAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [showPreIntro, setShowPreIntro] = useState(false);
  const handleClick = () => {
    // First show the pre-introduction screen; from there the user will proceed to Login
    setShowPreIntro(true);
  };

  const canProceed = tosAccepted && privacyAccepted;

  if (showLogin) {
    return <Login />;
  }

  if (showPreIntro) {
    return (
      <Preintroduction
        onNext={() => setShowLogin(true)}
        onBack={() => setShowPreIntro(false)}
      />
    );
  }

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
      {/* Scrollable Content */}
      <div className="relative z-10 min-h-screen overflow-y-auto">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center" style={{ color: "#1F6761FF" }}>
              {/* Logo Section */}
              <div className="mb-2">
                <Image
                  src="/picture/Logo_STIN.png"
                  alt="STIN Logo"
                  width={200}
                  height={192}
                  priority
                  className="mx-auto mb-1 max-h-48 w-auto h-auto"
                />
              </div>

              {/* Terms of Service Section */}
              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 font-['Noto_Sans_Thai']">
                  Term of Service
                </h1>
                <div
                  className="font-['Noto_Sans_Thai'] text-xs sm:text-sm max-w-full mx-auto p-4 sm:p-6 mb-4 rounded-lg overflow-y-auto max-h-64 sm:max-h-80 lg:max-h-96"
                  style={{ backgroundColor: "#F2D4CC" }}
                >
                  <p className="text-left leading-relaxed">
                    <strong>ข้อกำหนดและเงื่อนไขการใช้เกม Healthcare</strong>
                    <br />
                    <br />
                    <strong>
                      เกม Healthcare
                      พัฒนาขึ้นเพื่อเป็นเครื่องมือทางการศึกษาสำหรับนักศึกษาพยาบาล
                      โดยจำลองสถานการณ์การให้คำปรึกษาด้านสุขภาพจิตแก่ผู้ป่วยที่มีปัญหาครอบครัว
                      การใช้เกมนี้แสดงว่าคุณยอมรับและตกลงที่จะปฏิบัติตามข้อกำหนดและเงื่อนไขดังต่อไปนี้
                    </strong>
                    <br />
                    <br />
                    <strong>การใช้งานเกม</strong>
                    <br />
                    <br />
                    <strong>วัตถุประสงค์:</strong>{" "}
                    <strong>
                      คุณตกลงที่จะใช้เกมนี้เพื่อวัตถุประสงค์ทางการศึกษาเท่านั้น
                      และจะไม่นำไปใช้เพื่อวัตถุประสงค์ที่ผิดกฎหมายหรือไม่เหมาะสม
                    </strong>
                    <br />
                    <strong>การเล่นเกม:</strong>{" "}
                    <strong>
                      เกมจะนำเสนอสถานการณ์ให้คุณตอบคำถามของผู้ป่วยผ่านตัวเลือกต่างๆ
                      โดยคะแนนจะเพิ่มขึ้นเมื่อคุณตอบคำถามถูกต้อง
                      และจะถูกหักคะแนนหากตอบผิด
                      คุณจะต้องตอบคำถามข้อเดิมซ้ำจนกว่าจะตอบถูก
                    </strong>
                    <br />
                    <strong>การห้ามใช้โปรแกรมช่วยเล่น:</strong>{" "}
                    <strong>
                      คุณตกลงที่จะไม่ใช้โปรแกรมช่วยเล่น, สคริปต์, หรือวิธีการใดๆ
                      ที่จะทำให้คุณได้เปรียบในการเล่นเกมอย่างไม่เป็นธรรม
                      หรือบิดเบือนผลลัพธ์ของเกม
                    </strong>
                    <br />
                    <strong>การปฏิบัติตามกฎ:</strong>{" "}
                    <strong>
                      คุณตกลงที่จะปฏิบัติตามระเบียบและข้อกำหนดของเกมที่อาจมีการเปลี่ยนแปลงเป็นครั้งคราว
                    </strong>
                    <br />
                    <br />
                    <strong>ข้อมูลส่วนบุคคล</strong>
                    <br />
                    <br />
                    <strong>ข้อมูลที่เราจัดเก็บ:</strong>{" "}
                    <strong>
                      เราจะจัดเก็บข้อมูลส่วนบุคคลของคุณ ได้แก่ อีเมล,
                      รหัสนักศึกษา, ชื่อ-นามสกุล, และรูปโปรไฟล์
                      ที่คุณอัปโหลดเพื่อใช้เป็นรูปโปรไฟล์ในเกม
                    </strong>
                    <br />
                    <strong>วัตถุประสงค์การจัดเก็บข้อมูล:</strong>{" "}
                    <strong>
                      ข้อมูลเหล่านี้จะถูกใช้เพื่อวัตถุประสงค์ดังต่อไปนี้:
                      <br />
                      บันทึกผลลัพธ์การเล่นของคุณสำหรับการประเมินและติดตามผลโดยผู้พัฒนา
                      <br />
                      แสดง ชื่อ-นามสกุล, รูปโปรไฟล์, และคะแนน
                      ของคุณในหน้าสรุปผลหลังจบเกม
                      เพื่อเปรียบเทียบกับผู้เล่นคนอื่นๆ ใน Global Rank
                    </strong>
                    <br />
                    <strong>การปกป้องข้อมูล:</strong>{" "}
                    <strong>
                      เราจะปกป้องข้อมูลส่วนบุคคลของคุณ
                      และจะไม่เปิดเผยข้อมูลเหล่านี้กับบุคคลที่สาม
                      เว้นแต่จะได้รับความยินยอมจากคุณ
                      หรือเป็นไปตามที่กฎหมายกำหนด
                    </strong>
                    <br />
                    <strong>การเข้าถึงและการแก้ไขข้อมูล:</strong>{" "}
                    <strong>
                      หากคุณต้องการเข้าถึง, แก้ไข, หรือลบข้อมูลส่วนบุคคลของคุณ
                      โปรดติดต่อเราตามช่องทางที่ระบุไว้ด้านล่าง
                    </strong>
                    <br />
                    <br />
                    <strong>ลิขสิทธิ์</strong>
                    <br />
                    <br />
                    <strong>ความเป็นเจ้าของ:</strong>{" "}
                    <strong>
                      เกม Healthcare และเนื้อหาทั้งหมด รวมถึงแต่ไม่จำกัดเพียง
                      รูปภาพ, เสียง, ข้อความ, และโค้ดโปรแกรม
                      เป็นทรัพย์สินทางปัญญาของสภากาชาดไทย
                    </strong>
                    <br />
                    <strong>ข้อจำกัดการใช้งาน:</strong>{" "}
                    <strong>
                      คุณไม่มีสิทธิ์คัดลอก, ดัดแปลง, ทำซ้ำ, เผยแพร่,
                      หรือใช้เกมหรือเนื้อหาใดๆ
                      ของเกมเพื่อวัตถุประสงค์ทางการค้าหรือสร้างผลกำไรโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษรจากเรา
                    </strong>
                    <br />
                    <strong>การอนุญาตสำหรับการเผยแพร่ส่วนบุคคล:</strong>{" "}
                    <strong>
                      การบันทึกวิดีโอการเล่นเกมเพื่อเผยแพร่บนช่องทางโซเชียลมีเดียส่วนบุคคลโดยไม่มีเจตนาในการค้าหรือแสวงหาผลกำไรโดยตรง
                      ไม่ถือเป็นการละเมิดลิขสิทธิ์
                    </strong>
                    <br />
                    <br />
                    <strong>การแก้ไขข้อกำหนด</strong>
                    <br />
                    <br />
                    <strong>
                      เราสงวนสิทธิ์ในการแก้ไขหรือเปลี่ยนแปลงข้อกำหนดและเงื่อนไขเหล่านี้ได้ตลอดเวลา
                      การเปลี่ยนแปลงจะมีผลทันทีเมื่อมีการเผยแพร่ข้อกำหนดและเงื่อนไขฉบับแก้ไขในเกมหรือแพลตฟอร์มที่เกี่ยวข้อง
                      การใช้งานเกมอย่างต่อเนื่องของคุณถือเป็นการยอมรับข้อกำหนดที่แก้ไขแล้ว
                    </strong>
                    <br />
                    <br />
                    <strong>กฎหมายที่เกี่ยวข้อง</strong>
                    <br />
                    <br />
                    <strong>
                      ข้อกำหนดและเงื่อนไขเหล่านี้จะอยู่ภายใต้และตีความตามกฎหมายของประเทศไทย
                    </strong>
                    <br />
                    <br />
                    <strong>ติดต่อเรา</strong>
                    <br />
                    <br />
                    <strong>
                      หากคุณมีข้อสงสัยเกี่ยวกับข้อกำหนดและเงื่อนไขเหล่านี้
                      หรือต้องการติดต่อเราเกี่ยวกับข้อมูลส่วนบุคคลของคุณ
                      โปรดติดต่อเราที่ Gmail : loues.seem@gmail.com
                    </strong>
                  </p>
                </div>

                {/* TOS Agreement Checkbox */}
                <div className="flex items-center justify-center mb-6">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative mr-3 h-4 w-4 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={tosAccepted}
                        onChange={(e) => setTosAccepted(e.target.checked)}
                        className="sr-only"
                      />
                      <div className="w-4 h-4 relative">
                        <Image
                          src="/picture/CheckBox.png"
                          alt="Checkbox"
                          fill
                          sizes="16px"
                          className="object-contain"
                        />
                        {tosAccepted && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Image
                              src="/picture/CheckMark.png"
                              alt="Checkmark"
                              width={12}
                              height={12}
                              className="object-contain"
                            />
                          </div>
                        )}
                      </div>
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

              {/* Privacy Policy Section */}
              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 font-['Noto_Sans_Thai']">
                  Privacy Policy
                </h1>
                <div
                  className="font-['Noto_Sans_Thai'] text-xs sm:text-sm max-w-full mx-auto p-4 sm:p-6 mb-4 rounded-lg overflow-y-auto max-h-64 sm:max-h-80 lg:max-h-96"
                  style={{ backgroundColor: "#F2D4CC" }}
                >
                  <p className="text-left leading-relaxed">
                    <strong>1. ข้อมูลที่เราเก็บรวบรวม</strong>
                    <br />
                    <br />
                    <strong>
                      เราเก็บรวบรวมข้อมูลส่วนบุคคลจากคุณเมื่อคุณลงทะเบียนหรือใช้เกมของเรา
                      ข้อมูลเหล่านี้รวมถึง:
                    </strong>
                    <br />
                    <strong>ข้อมูลระบุตัวตน:</strong>
                    <br />
                    <strong>
                      อีเมล: สำหรับการยืนยันตัวตนและการติดต่อที่จำเป็น
                    </strong>
                    <br />
                    <strong>
                      รหัสนักศึกษา:
                      ใช้เพื่อระบุตัวตนของคุณในฐานะนักศึกษาและเชื่อมโยงกับผลการเรียนรู้
                    </strong>
                    <br />
                    <strong>
                      ชื่อ-นามสกุล: เพื่อแสดงผลคะแนน จัดอันดับในเกม
                      และระบุตัวตนของคุณในระบบหลังบ้าน
                    </strong>
                    <br />
                    <strong>ข้อมูลโปรไฟล์:</strong>
                    <br />
                    <strong>
                      รูปโปรไฟล์: รูปที่คุณอัปโหลดเพื่อใช้เป็นภาพแทนตัวในเกม
                    </strong>
                    <br />
                    <strong>ข้อมูลการเล่นเกม:</strong>
                    <br />
                    <strong>
                      ชื่อผู้เล่นในแต่ละด่าน:
                      ชื่อที่คุณตั้งขึ้นเองก่อนเริ่มเล่นในแต่ละด่าน
                    </strong>
                    <br />
                    <strong>
                      คะแนนที่ได้รับ: บันทึกผลคะแนนที่คุณทำได้ในแต่ละรอบการเล่น
                    </strong>
                    <br />
                    <strong>
                      ข้อมูลการตอบคำถาม:
                      บันทึกรูปแบบการตอบคำถามของคุณเพื่อการวิเคราะห์และปรับปรุงเกม
                    </strong>
                    <br />
                    <strong>
                      สถิติการเล่น: ระยะเวลาที่ใช้ในการเล่น จำนวนครั้งที่เล่น
                      และข้อมูลอื่นๆ ที่เกี่ยวข้องกับพฤติกรรมการเล่น
                    </strong>
                    <br />
                    <br />
                    <strong>2. วัตถุประสงค์ในการใช้ข้อมูล</strong>
                    <br />
                    <br />
                    <strong>
                      เราใช้ข้อมูลที่เก็บรวบรวมเพื่อวัตถุประสงค์ดังนี้:
                    </strong>
                    <br />
                    <strong>
                      ให้บริการเกม:
                      เพื่อให้คุณสามารถเข้าถึงและใช้งานฟังก์ชันต่างๆ
                      ของเกมได้อย่างสมบูรณ์
                    </strong>
                    <br />
                    <strong>
                      จัดการบัญชี: เพื่อลงทะเบียน ยืนยันตัวตน
                      และจัดการบัญชีผู้ใช้งานของคุณ
                    </strong>
                    <br />
                    <strong>
                      แสดงผลคะแนนและอันดับ: เพื่อแสดงชื่อ-นามสกุล รูปโปรไฟล์
                      และคะแนนของคุณในตาราง Global Rank
                      เพื่อเปรียบเทียบกับผู้เล่นคนอื่นๆ
                    </strong>
                    <br />
                    <strong>
                      สร้างเกียรติบัตร:
                      ชื่อผู้เล่นที่คุณตั้งขึ้นในแต่ละด่านจะถูกนำไปใช้เพื่อสร้างเกียรติบัตร
                      หากคุณทำคะแนนได้ตั้งแต่ 500 คะแนนขึ้นไป
                    </strong>
                    <br />
                    <strong>
                      วิเคราะห์และปรับปรุง:
                      เพื่อวิเคราะห์พฤติกรรมการเล่นและผลการเรียนรู้ของผู้ใช้งาน
                      ซึ่งช่วยให้เราสามารถปรับปรุงและพัฒนาเนื้อหาเกมให้มีประสิทธิภาพมากยิ่งขึ้น
                    </strong>
                    <br />
                    <strong>
                      สนับสนุนผู้ใช้งาน:
                      เพื่อตอบคำถามและให้ความช่วยเหลือเมื่อคุณประสบปัญหาในการใช้งานเกม
                    </strong>
                    <br />
                    <strong>
                      ประเมินผลการเรียนรู้:
                      ข้อมูลของคุณจะถูกเก็บไว้ในระบบหลังบ้านของผู้พัฒนาเพื่อใช้ในการประเมินผลและติดตามความก้าวหน้าทางการเรียนรู้
                    </strong>
                    <br />
                    <br />
                    <strong>3. การเปิดเผยข้อมูล</strong>
                    <br />
                    <br />
                    <strong>
                      เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของคุณกับบุคคลที่สาม
                      เว้นแต่ในกรณีดังต่อไปนี้:
                    </strong>
                    <br />
                    <strong>
                      ได้รับความยินยอม:
                      เราจะเปิดเผยข้อมูลของคุณเมื่อคุณให้ความยินยอมอย่างชัดแจ้ง
                    </strong>
                    <br />
                    <strong>
                      ตามที่กฎหมายกำหนด:
                      เราอาจเปิดเผยข้อมูลของคุณหากจำเป็นต้องทำตามกฎหมาย
                      คำสั่งศาล หรือหน่วยงานราชการที่มีอำนาจ
                    </strong>
                    <br />
                    <br />
                    <strong>4. การรักษาความปลอดภัยของข้อมูล</strong>
                    <br />
                    <br />
                    <strong>
                      เราให้ความสำคัญกับการรักษาความปลอดภัยของข้อมูลส่วนบุคคลของคุณ
                      เราได้ใช้มาตรการทางเทคนิคและการบริหารจัดการที่เหมาะสมเพื่อปกป้องข้อมูลของคุณจากการเข้าถึงโดยไม่ได้รับอนุญาต
                      การใช้งาน การเปลี่ยนแปลง หรือการเปิดเผย อย่างไรก็ตาม
                      ไม่มีระบบใดที่สามารถรับประกันความปลอดภัยของข้อมูลได้อย่างสมบูรณ์
                      100%
                    </strong>
                    <br />
                    <br />
                    <strong>5. ระยะเวลาในการจัดเก็บข้อมูล</strong>
                    <br />
                    <br />
                    <strong>
                      เราจะจัดเก็บข้อมูลส่วนบุคคลของคุณตราบเท่าที่จำเป็นสำหรับวัตถุประสงค์ที่ระบุไว้ในนโยบายความเป็นส่วนตัวนี้
                      หรือตามระยะเวลาที่กฎหมายกำหนด
                    </strong>
                    <br />
                    <br />
                    <strong>6. การจัดการข้อมูลชื่อในเกม</strong>
                    <br />
                    <br />
                    <strong>
                      การยกเลิกการจดจำชื่อ:
                      คุณสามารถยกเลิกการจดจำและใช้ชื่อที่คุณตั้งขึ้นในแต่ละด่านได้ตลอดเวลา
                      โดยการ เริ่มเล่นเกมใหม่ หรือ ปิดตัวเกม
                    </strong>
                    <br />
                    <br />
                    <strong>7. สิทธิ์ของคุณในฐานะเจ้าของข้อมูล</strong>
                    <br />
                    <br />
                    <strong>
                      คุณมีสิทธิ์ดังต่อไปนี้เกี่ยวกับข้อมูลส่วนบุคคลของคุณ:
                    </strong>
                    <br />
                    <strong>
                      สิทธิ์ในการเข้าถึง:
                      คุณมีสิทธิ์เข้าถึงและขอสำเนาข้อมูลส่วนบุคคลที่เราเก็บไว้เกี่ยวกับคุณ
                    </strong>
                    <br />
                    <strong>
                      สิทธิ์ในการแก้ไข:
                      คุณมีสิทธิ์ขอให้เราแก้ไขข้อมูลส่วนบุคคลที่ไม่ถูกต้องหรือไม่สมบูรณ์
                    </strong>
                    <br />
                    <strong>
                      สิทธิ์ในการลบ:
                      คุณมีสิทธิ์ขอให้เราลบข้อมูลส่วนบุคคลของคุณภายใต้เงื่อนไขที่กฎหมายกำหนด
                    </strong>
                    <br />
                    <strong>
                      สิทธิ์ในการเพิกถอนความยินยอม:
                      คุณมีสิทธิ์เพิกถอนความยินยอมที่คุณได้ให้ไว้สำหรับการเก็บรวบรวม
                      ใช้ หรือเปิดเผยข้อมูลส่วนบุคคลของคุณได้ทุกเมื่อ
                    </strong>
                    <br />
                    <strong>
                      หากต้องการใช้สิทธิ์เหล่านี้
                      โปรดติดต่อเราตามรายละเอียดในหัวข้อ &quot;ติดต่อเรา&quot;
                    </strong>
                    <br />
                    <br />
                    <strong>8. การเปลี่ยนแปลงนโยบายความเป็นส่วนตัว</strong>
                    <br />
                    <br />
                    <strong>
                      เราอาจปรับปรุงนโยบายความเป็นส่วนตัวนี้เป็นครั้งคราว
                      เพื่อให้สอดคล้องกับการเปลี่ยนแปลงแนวปฏิบัติของเราหรือกฎหมายที่เกี่ยวข้อง
                      เราจะแจ้งให้คุณทราบถึงการเปลี่ยนแปลงที่สำคัญโดยการประกาศในเกมหรือผ่านช่องทางที่เหมาะสมอื่นๆ
                      การใช้งานเกมอย่างต่อเนื่องของคุณหลังจากมีการเปลี่ยนแปลงนโยบายนี้
                      ถือว่าคุณยอมรับการเปลี่ยนแปลงดังกล่าว
                    </strong>
                  </p>
                </div>

                {/* Privacy Policy Agreement Checkbox */}
                <div className="flex items-center justify-center mb-8">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative mr-3 h-4 w-4 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                        className="sr-only"
                      />
                      <div className="w-4 h-4 relative">
                        <Image
                          src="/picture/CheckBox.png"
                          alt="Checkbox"
                          fill
                          sizes="16px"
                          className="object-contain"
                        />
                        {privacyAccepted && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Image
                              src="/picture/CheckMark.png"
                              alt="Checkmark"
                              width={12}
                              height={12}
                              className="object-contain"
                            />
                          </div>
                        )}
                      </div>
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

              {/* Action Section */}
              <div className="pb-8">
                {canProceed && (
                  <button
                    onClick={handleClick}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 sm:py-3 sm:px-8 rounded-lg transition-colors duration-200 shadow-lg text-sm sm:text-base font-['Noto_Sans_Thai']"
                  >
                    ดำเนินการต่อ
                  </button>
                )}

                {!canProceed && (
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
