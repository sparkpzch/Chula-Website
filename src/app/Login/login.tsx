/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import IntroductionGame2 from "../Introduction/introductiongame2";
import Mapping from "../ScoreMapping/mapping";
import Image from "next/image";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { User, Edit } from "lucide-react";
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
    <div className="min-h-screen bg-gradient-to-br from-pink-200 via-pink-100 to-pink-50 flex flex-col md:flex-row relative">
      {/* Artwork Section - 30% on mobile (top), 70% on desktop (left) */}
      <div className="w-full h-[30vh] min-h-[200px] md:w-[70%] md:h-full absolute top-0 left-0 md:relative md:top-auto md:left-auto overflow-hidden z-0">
        {/* Fullscreen STIN_Art.png background */}
        <Image
          src="/picture/STIN_Art.png"
          alt="STIN Art"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Login Container - 70% on mobile (bottom), 30% on desktop (right) */}
      <div className="w-full h-[70vh] md:w-[30%] md:h-full absolute top-[30vh] left-0 md:relative md:top-auto md:left-auto flex items-center justify-center p-3 md:p-6 rounded-t-[32px] md:rounded-l-[32px] md:rounded-t-none overflow-hidden z-10">
        {/* Background image */}
        <Image
          src="/picture/background_orange.png"
          alt="Background"
          fill
          className="object-cover"
        />
        {/* Content overlay */}
        <div className="relative z-10 w-full max-w-sm mx-auto h-full flex flex-col justify-center py-2 md:py-0">
          {/* Profile Icon */}
          <div className="flex justify-center mb-2 md:mb-6">
            <div
              className="relative w-12 h-12 md:w-20 md:h-20 rounded-full overflow-hidden border-1 border-teal-500 flex items-center justify-center shadow-lg"
              style={{ background: "rgba(255,255,255,0.7)" }}
            >
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt="Profile preview"
                  fill
                  className="object-cover"
                />
              ) : (
                <svg
                  className="w-10 h-10 text-teal-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </div>

          {/* Form */}
          <form
            className="space-y-1 md:space-y-4 flex-1 flex flex-col justify-center"
            onSubmit={handleSubmit}
          >
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-teal-600 font-medium text-xs md:text-base mb-0.5"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="กรุณาใส่อีเมลของคุณ"
                maxLength={55}
                className="w-full px-2 py-1.5 md:px-3 md:py-2 bg-pink-50 border-2 border-teal-400 rounded-lg focus:outline-none focus:border-teal-500 focus:bg-white transition-all duration-200 placeholder-gray-400 text-gray-700 text-xs md:text-sm"
                required
                disabled={isSubmitting}
              />
            </div>
            {/* Student ID Field */}
            <div>
              <label
                htmlFor="studentId"
                className="block text-teal-600 font-medium text-xs md:text-base mb-0.5"
              >
                รหัสนักศึกษา
              </label>
              <input
                type="text"
                id="studentId"
                name="studentId"
                value={formData.studentId}
                onChange={handleInputChange}
                placeholder="เช่น 0000000000"
                maxLength={10}
                className="w-full px-2 py-1.5 md:px-3 md:py-2 bg-pink-50 border-2 border-teal-400 rounded-lg focus:outline-none focus:border-teal-500 focus:bg-white transition-all duration-200 placeholder-gray-400 text-gray-700 text-xs md:text-sm"
                required
                disabled={isSubmitting}
              />
            </div>
            {/* Name and Surname Fields */}
            <div className="grid grid-cols-1 gap-1 md:gap-3">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-teal-600 font-medium text-xs md:text-base mb-0.5"
                >
                  ชื่อ
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  maxLength={255}
                  className="w-full px-2 py-1.5 md:px-3 md:py-2 bg-pink-50 border-2 border-teal-400 rounded-lg focus:outline-none focus:border-teal-500 focus:bg-white transition-all duration-200 text-gray-700 text-xs md:text-sm"
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-teal-600 font-medium text-xs md:text-base mb-0.5"
                >
                  นามสกุล
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  maxLength={255}
                  className="w-full px-2 py-1.5 md:px-3 md:py-2 bg-pink-50 border-2 border-teal-400 rounded-lg focus:outline-none focus:border-teal-500 focus:bg-white transition-all duration-200 text-gray-700 text-xs md:text-sm"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
            {/* Profile Picture Section */}
            <div className="flex flex-col gap-1 md:gap-3">
              <div className="flex-1">
                <label className="block text-teal-600 font-medium text-xs md:text-sm mb-0.5">
                  รูปโปรไฟล์ (ไม่บังคับ)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-1 py-0.5 md:px-2 md:py-1 border-2 border-teal-400 rounded-lg focus:outline-none focus:border-teal-600 transition-colors file:mr-1 file:py-0.5 file:px-1 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 bg-pink-50 text-xs"
                  disabled={isSubmitting || isUploading}
                />
                {isUploading && (
                  <p className="text-xs text-teal-600 mt-0.5">
                    กำลังอัปโหลดรูปภาพ...
                  </p>
                )}
              </div>

              {/* Profile Picture Preview */}
              <div className="flex justify-center">
                {selectedImage && (
                  <div
                    className="relative w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden border-2 border-pink-400 flex-shrink-0"
                    style={{ background: "rgba(255,255,255,0.7)" }}
                  >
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
                  <div
                    className="relative w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden border-2 border-pink-400 flex-shrink-0 flex items-center justify-center"
                    style={{ background: "rgba(255,255,255,0.7)" }}
                  >
                    <svg
                      className="w-5 h-5 md:w-6 md:h-6 text-teal-400"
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
            </div>{" "}
            {/* Submit Button */}
            <div className="pt-1 md:pt-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-400 hover:bg-orange-500 disabled:bg-orange-300 disabled:cursor-not-allowed text-white font-semibold text-xs md:text-base py-1.5 md:py-2 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-300"
              >
                {isSubmitting ? "กำลังส่ง..." : "Enter game"}
              </button>
            </div>
          </form>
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
