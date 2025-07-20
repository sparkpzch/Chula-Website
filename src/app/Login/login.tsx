/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import IntroductionGame2 from "../Introduction/introductiongame2";
import Mapping from "../ScoreMapping/mapping";
import Image from "next/image";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// TODO: Uncomment if production
// import Mapping from "../ScoreMapping/mapping";
import { useAppDispatch } from "../store/hooks";
import { setUser, loadUserFromStorage } from "../store/userSlice";

interface User {
  user_id: number;
  email: string;
  student_id: string;
  firstname: string;
  lastname: string;
  profile_pic_url: string | null;
  score: number;
}

export default function Login() {
  const dispatch = useAppDispatch();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    studentId: "",
    firstName: "",
    lastName: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  // Show Mapping after login
  const [showMapping, setShowMapping] = useState(false);
  const [showIntroGame2, setShowIntroGame2] = useState(false);
  // Add state for top users
  const [topUsers, setTopUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  // Load user data from localStorage on component mount
  useEffect(() => {
    dispatch(loadUserFromStorage());
  }, [dispatch]);

  // Add useEffect to fetch top users
  useEffect(() => {
    const fetchTopUsers = async () => {
      try {
        const response = await fetch("/api/users");
        if (response.ok) {
          const users = await response.json();
          // Sort by score descending and take top 10
          const sortedUsers = users
            .sort((a: User, b: User) => b.score - a.score)
            .slice(0, 10);
          setTopUsers(sortedUsers);
        } else {
          console.error("Failed to fetch users");
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchTopUsers();
  }, []);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (
      !formData.email ||
      !formData.studentId ||
      !formData.firstName ||
      !formData.lastName
    ) {
      toast.error("Please fill in all required fields!");
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address!");
      return false;
    }

    // Email length validation (max 55 characters)
    if (formData.email.length > 55) {
      toast.error("Email must be 55 characters or less!");
      return false;
    }

    // Student ID length validation (max 10 characters)
    if (formData.studentId.length > 10) {
      toast.error("Student ID must be 10 characters or less!");
      return false;
    }

    // Name length validation (max 255 characters each)
    if (formData.firstName.length > 255) {
      toast.error("First name must be 255 characters or less!");
      return false;
    }

    if (formData.lastName.length > 255) {
      toast.error("Last name must be 255 characters or less!");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    let imageUrl = null;
    try {
      if (selectedFile) {
        setIsUploading(true);
        try {
          // Try presigned URL upload first
          const presignRes = await fetch("/api/s3-presign", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileType: selectedFile.type }),
          });
          const presignData = await presignRes.json();

          if (!presignRes.ok) {
            throw new Error(presignData.error || "Failed to get presigned URL");
          }

          const uploadRes = await fetch(presignData.url, {
            method: "PUT",
            headers: {
              "Content-Type": selectedFile.type,
            },
            body: selectedFile,
          });

          if (!uploadRes.ok) {
            throw new Error(`Presigned upload failed: ${uploadRes.status}`);
          }

          imageUrl = presignData.publicUrl;
        } catch (presignError) {
          console.warn(
            "Presigned upload failed, trying server-side upload:",
            presignError
          );

          // Fallback to server-side upload
          const formData = new FormData();
          formData.append("file", selectedFile);

          const serverUploadRes = await fetch("/api/s3-upload", {
            method: "POST",
            body: formData,
          });

          if (!serverUploadRes.ok) {
            const errorData = await serverUploadRes.json();
            throw new Error(errorData.error || "Server-side upload failed");
          }

          const serverUploadData = await serverUploadRes.json();
          imageUrl = serverUploadData.publicUrl;
        }
      }

      // 3. Submit user data
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          profileImageUrl: imageUrl,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("userScore", "0");
        dispatch(
          setUser({
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
          })
        );
        setFormData({
          email: "",
          studentId: "",
          firstName: "",
          lastName: "",
        });
        setSelectedImage(null);
        setSelectedFile(null);
        // setUploadedImageUrl(null); // No longer needed
        const fileInput = document.querySelector(
          'input[type="file"]'
        ) as HTMLInputElement;
        if (fileInput) fileInput.value = "";
        toast.success("ลงชื่อเข้าใช้สำเร็จ!");
        setTimeout(() => {
          setShowMapping(true);
        }, 1000);
      } else {
        if (data.error) {
          switch (data.error) {
            case "Email already exists":
              toast.error("อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น");
              break;
            case "Student ID already exists":
              toast.error(
                "รหัสนักศึกษานี้ถูกใช้งานแล้ว กรุณาตรวจสอบรหัสนักศึกษา"
              );
              break;
            case "Name already exists":
              toast.error("กรุณาอย่าใช้ชื่อซ้ำ");
              break;
            case "Profile picture URL already exists":
              toast.error("รูปโปรไฟล์นี้ถูกใช้งานแล้ว กรุณาเลือกรูปอื่น");
              break;
            case "Duplicate data detected. Please check your information.":
              toast.error("พบข้อมูลที่ซ้ำกัน กรุณาตรวจสอบข้อมูลของคุณ");
              break;
            case "All required fields must be filled":
              toast.error("กรุณากรอกข้อมูลให้ครบทุกช่อง");
              break;
            case "Invalid email format":
              toast.error("รูปแบบอีเมลไม่ถูกต้อง");
              break;
            case "Email must be 55 characters or less":
              toast.error("อีเมลต้องมีความยาวไม่เกิน 55 ตัวอักษร");
              break;
            case "Student ID must be 10 characters or less":
              toast.error("รหัสนักศึกษาต้องมีความยาวไม่เกิน 10 ตัวอักษร");
              break;
            case "Name fields must be 255 characters or less":
              toast.error("ชื่อและนามสกุลต้องมีความยาวไม่เกิน 255 ตัวอักษร");
              toast.error("ชื่อและนามสกุลต้องมีความยาวไม่เกิน 255 ตัวอักษร");
              break;
            case "Registration failed":
              toast.error("การลงทะเบียนล้มเหลว กรุณาลองอีกครั้งในภายหลัง");
              break;
            default:
              toast.error(data.error);
          }
        } else {
          toast.error("ลงชื่อเข้าใช้ไม่สำเร็จ กรุณาลองอีกครั้ง...");
        }
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      const errMsg =
        error instanceof Error && error.message
          ? error.message
          : "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองอีกครั้ง";
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  // Show Mapping after login
  if (showMapping) {
    return <Mapping />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Top section - Image (30% on mobile, 70% on desktop) */}
      <div className="h-[30vh] md:h-screen md:w-[70%] relative">
        <Image
          src="/picture/STIN_Art.png"
          alt="STIN Art"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Bottom section - Login Form (70% on mobile, 30% on desktop) */}
      <div className="flex-1 md:w-[30%] relative md:rounded-l-2xl overflow-hidden">
        {/* Background image */}
        <Image
          src="/picture/background_orange.png"
          alt="Background"
          fill
          className="object-cover"
        />

        {/* Login Form Container */}
        <div className="relative z-10 h-full flex flex-col">
          {/* Login Form Card */}
          <div className="flex-1 p-4 md:p-6 flex flex-col justify-center">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-4 md:p-6 mx-2 md:mx-4">
              <form className="space-y-3 md:space-y-4" onSubmit={handleSubmit}>
                {/* Email Field */}
                <div>
                  <label className="block text-teal-600 font-bold text-sm mb-1 font-['Noto_Sans_Thai']">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    maxLength={55}
                    className="w-full px-3 py-2 border-b-2 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-sm font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                    required
                    disabled={isSubmitting}
                    placeholder="กรุณาใส่อีเมลของคุณ"
                    style={{ backgroundColor: "transparent" }}
                  />
                </div>

                {/* Student ID Field */}
                <div>
                  <label className="block text-teal-600 font-bold text-sm mb-1 font-['Noto_Sans_Thai']">
                    รหัสนักศึกษา
                  </label>
                  <input
                    type="text"
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    maxLength={10}
                    className="w-full px-3 py-2 border-b-2 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-sm font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                    required
                    disabled={isSubmitting}
                    placeholder="เช่น 1234567890"
                    style={{ backgroundColor: "transparent" }}
                  />
                </div>

                {/* Name Fields Row */}
                <div className="flex flex-col sm:flex-row gap-2">
                  {/* First Name Field */}
                  <div className="flex-1">
                    <label className="block text-teal-600 font-bold text-sm mb-1 font-['Noto_Sans_Thai']">
                      ชื่อ
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      maxLength={255}
                      className="w-full px-3 py-2 border-b-2 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-sm font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                      required
                      disabled={isSubmitting}
                      style={{ backgroundColor: "transparent" }}
                    />
                  </div>

                  {/* Last Name Field */}
                  <div className="flex-1">
                    <label className="block text-teal-600 font-bold text-sm mb-1 font-['Noto_Sans_Thai']">
                      นามสกุล
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      maxLength={255}
                      className="w-full px-3 py-2 border-b-2 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-sm font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                      required
                      disabled={isSubmitting}
                      style={{ backgroundColor: "transparent" }}
                    />
                  </div>
                </div>

                {/* Profile Picture Section */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1 font-['Noto_Sans_Thai']">
                      รูปโปรไฟล์ (ไม่บังคับ)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full text-xs px-2 py-1 border border-teal-400 rounded focus:outline-none focus:border-teal-600 transition-colors file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 bg-white/70"
                      disabled={isSubmitting || isUploading}
                    />
                    {isUploading && (
                      <p className="text-xs text-teal-600 mt-1 font-['Noto_Sans_Thai']">
                        กำลังอัปโหลดรูปภาพ...
                      </p>
                    )}
                  </div>

                  {/* Profile Picture Preview */}
                  <div className="flex justify-center sm:justify-start">
                    {selectedImage && (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-pink-400 bg-pink-100 flex-shrink-0">
                        <Image
                          src={selectedImage}
                          alt="Profile preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    {/* Default Avatar if no image selected */}
                    {!selectedImage && (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-pink-400 bg-pink-100 flex-shrink-0 flex items-center justify-center">
                        <svg
                          className="w-6 h-6 text-teal-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-orange-400 hover:bg-orange-500 disabled:bg-orange-300 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg text-sm font-['Noto_Sans_Thai']"
                >
                  {isSubmitting ? "กำลังส่ง..." : "เข้าเกม"}
                </button>
              </form>
            </div>
          </div>

          {/* Global Score Card - Compact version */}
          <div className="p-2 md:p-4 mx-2 md:mx-4 mb-2 md:mb-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-3 md:p-4">
              <h2 className="text-teal-600 font-bold text-base md:text-lg mb-2 md:mb-3 font-['Noto_Sans_Thai']">
                จัดอันดับ
              </h2>

              <div className="space-y-1 md:space-y-2 max-h-32 md:max-h-48 overflow-y-auto">
                {isLoadingUsers ? (
                  // Loading state
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600 mx-auto"></div>
                    <p className="text-xs text-gray-600 mt-1 font-['Noto_Sans_Thai']">
                      กำลังโหลดข้อมูล...
                    </p>
                  </div>
                ) : topUsers.length > 0 ? (
                  // Display top users
                  topUsers.slice(0, 5).map((user, index) => {
                    const getRankColor = (rank: number) => {
                      if (rank === 1) return "bg-yellow-400"; // Gold
                      if (rank === 2) return "bg-gray-400"; // Silver
                      if (rank === 3) return "bg-orange-400"; // Bronze
                      return "bg-blue-400"; // Default for ranks 4-10
                    };

                    const rankColor = getRankColor(index + 1);

                    return (
                      <div
                        key={user.user_id}
                        className="flex items-center gap-2 p-1 rounded hover:bg-white/20 transition-colors"
                      >
                        <div
                          className={`w-5 h-5 md:w-6 md:h-6 ${rankColor} rounded-full flex items-center justify-center font-bold text-white text-xs`}
                        >
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-xs font-['Noto_Sans_Thai']">
                            {user.score} คะแนน
                          </div>
                          <div className="text-xs text-gray-600 font-['Noto_Sans_Thai'] truncate">
                            {user.firstname} {user.lastname}
                          </div>
                        </div>
                        <div className="w-5 h-5 md:w-6 md:h-6 rounded-full overflow-hidden border border-teal-400 bg-teal-100 flex-shrink-0">
                          {user.profile_pic_url ? (
                            <Image
                              src={user.profile_pic_url}
                              alt={`${user.firstname} profile`}
                              width={20}
                              height={20}
                              className="object-cover w-full h-full md:w-6 md:h-6"
                            />
                          ) : (
                            <div className="w-full h-full bg-teal-400 flex items-center justify-center">
                              <svg
                                className="w-2 h-2 md:w-3 md:h-3 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  // No users found
                  <div className="text-center py-4">
                    <p className="text-gray-600 text-xs font-['Noto_Sans_Thai']">
                      ยังไม่มีข้อมูลผู้เล่น
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
}
