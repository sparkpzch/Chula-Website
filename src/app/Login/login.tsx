"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Mapping from "../ScoreMapping/mapping";
import { useAppDispatch } from "../store/hooks";
import { setUser, loadUserFromStorage } from "../store/userSlice";

// Add interface for user data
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
  // const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null); // S3 URL after login
  const [formData, setFormData] = useState({
    email: "",
    studentId: "",
    firstName: "",
    lastName: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showMapping, setShowMapping] = useState(false);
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

  // Only show preview, do not upload yet
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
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
    if (!validateForm()) return;
    setIsSubmitting(true);
    let s3ImageUrl: string | null = null;
    try {
      // 1. Upload to S3 using presigned URL if file selected
      if (selectedFile) {
        setIsUploading(true);
        // 1.1 Get presigned URL
        const presignRes = await fetch("/api/s3-presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileType: selectedFile.type }),
        });
        const presignData = await presignRes.json();
        if (!presignRes.ok || !presignData.url || !presignData.publicUrl) {
          toast.error(presignData.error || "Failed to get S3 upload URL");
          setIsUploading(false);
          setIsSubmitting(false);
          return;
        }
        // 1.2 Upload file directly to S3
        const s3Upload = await fetch(presignData.url, {
          method: "PUT",
          headers: { "Content-Type": selectedFile.type },
          body: selectedFile,
        });
        if (!s3Upload.ok) {
          toast.error("Failed to upload image to S3");
          setIsUploading(false);
          setIsSubmitting(false);
          return;
        }
        s3ImageUrl = presignData.publicUrl;
        setIsUploading(false);
      }
      // 2. Register user with S3 image url
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, profileImageUrl: s3ImageUrl }),
      });
      const data = await response.json();
      if (response.ok) {
        // Reset score to 0 for new login
        localStorage.setItem("userScore", "0");
        dispatch(
          setUser({
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
          })
        );
        setFormData({ email: "", studentId: "", firstName: "", lastName: "" });
        setSelectedImage(null);
        setSelectedFile(null);
        // setUploadedImageUrl(s3ImageUrl);
        // Reset file input
        const fileInput = document.querySelector(
          'input[type="file"]'
        ) as HTMLInputElement;
        if (fileInput) fileInput.value = "";
        // 3. Check if user is in top 10, if not, delete S3 image
        let keepImage = false;
        try {
          const usersRes = await fetch("/api/users");
          if (usersRes.ok) {
            const users = await usersRes.json();
            const sorted = users
              .sort((a: User, b: User) => b.score - a.score)
              .slice(0, 10);
            keepImage = sorted.some((u: User) => u.email === formData.email);
          }
        } catch {}
        if (!keepImage && s3ImageUrl) {
          // Call new S3 delete API
          await fetch("/api/s3-delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: s3ImageUrl }),
          });
        }
        setTimeout(() => {
          toast.success("ลงชื่อเข้าใช้สำเร็จ!");
          setShowMapping(true);
        }, 500);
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
        // If registration failed, delete uploaded image
        if (s3ImageUrl) {
          await fetch("/api/s3-delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: s3ImageUrl }),
          });
        }
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองอีกครั้ง");
      // If error, delete uploaded image
      if (s3ImageUrl) {
        await fetch("/api/s3-delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: s3ImageUrl }),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // If showMapping is true, render the Mapping component instead
  if (showMapping) {
    return <Mapping />;
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      <div className="flex flex-col lg:flex-row gap-8 max-w-6xl w-full relative z-10">
        {/* Login Form Card */}
        <div
          className="backdrop-blur-sm rounded-3xl shadow-2xl p-8 lg:p-12 flex-1 max-w-md mx-auto lg:mx-0 border-4 border-teal-400"
          style={{ backgroundColor: "#F2D4CD" }}
        >
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label className="block text-teal-600 font-bold text-lg mb-3 font-['Noto_Sans_Thai']">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                maxLength={55}
                className="w-full px-4 py-4 border-b-4 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-lg font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                required
                disabled={isSubmitting}
                style={{ backgroundColor: "transparent" }}
              />
            </div>

            {/* Student ID Field */}
            <div>
              <label className="block text-teal-600 font-bold text-lg mb-3 font-['Noto_Sans_Thai']">
                รหัสนักศึกษา
              </label>
              <input
                type="text"
                name="studentId"
                value={formData.studentId}
                onChange={handleInputChange}
                maxLength={10}
                className="w-full px-4 py-4 border-b-4 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-lg font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                required
                disabled={isSubmitting}
                style={{ backgroundColor: "transparent" }}
              />
            </div>

            {/* Name Fields Row */}
            <div className="flex gap-4">
              {/* First Name Field */}
              <div className="flex-1">
                <label className="block text-teal-600 font-bold text-lg mb-3 font-['Noto_Sans_Thai']">
                  ชื่อจริง
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  maxLength={255}
                  className="w-full px-4 py-4 border-b-4 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-lg font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                  required
                  disabled={isSubmitting}
                  style={{ backgroundColor: "transparent" }}
                />
              </div>

              {/* Last Name Field */}
              <div className="flex-1">
                <label className="block text-teal-600 font-bold text-lg mb-3 font-['Noto_Sans_Thai']">
                  นามสกุล
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  maxLength={255}
                  className="w-full px-4 py-4 border-b-4 border-teal-400 bg-transparent focus:outline-none focus:border-teal-600 transition-colors text-lg font-medium placeholder-teal-400/70 font-['Noto_Sans_Thai']"
                  required
                  disabled={isSubmitting}
                  style={{ backgroundColor: "transparent" }}
                />
              </div>
            </div>

            {/* Profile Picture Section */}
            <div className="flex items-center gap-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2 font-['Noto_Sans_Thai']">
                  รูปโปรไฟล์ (ไม่บังคับ)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-3 border-2 border-teal-400 rounded-lg focus:outline-none focus:border-teal-600 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 bg-white/70"
                  disabled={isSubmitting || isUploading}
                />
                {isUploading && (
                  <p className="text-sm text-teal-600 mt-2 font-['Noto_Sans_Thai']">
                    กำลังอัปโหลดรูปภาพ...
                  </p>
                )}
              </div>

              {/* Profile Picture Preview */}
              {selectedImage && (
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-pink-400 bg-pink-100 flex-shrink-0">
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
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-pink-400 bg-pink-100 flex-shrink-0 flex items-center justify-center">
                  <svg
                    className="w-12 h-12 text-teal-400"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-orange-400 hover:bg-orange-500 disabled:bg-orange-300 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-2xl transition-colors shadow-lg text-xl font-['Noto_Sans_Thai']"
            >
              {isSubmitting ? "กำลังส่ง..." : "Login"}
            </button>
          </form>
        </div>

        {/* Global Score Card */}
        <div
          className="backdrop-blur-sm rounded-3xl shadow-2xl p-8 flex-1 max-w-md mx-auto lg:mx-0 border-4 border-teal-400"
          style={{ backgroundColor: "#F2D4CD" }}
        >
          <h2 className="text-teal-600 font-bold text-2xl mb-6 font-['Noto_Sans_Thai']">
            จัดอันดับ
          </h2>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {isLoadingUsers ? (
              // Loading state
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                <p className="text-sm text-gray-600 mt-2 font-['Noto_Sans_Thai']">
                  กำลังโหลดข้อมูล...
                </p>
              </div>
            ) : topUsers.length > 0 ? (
              // Display top users
              topUsers.map((user, index) => {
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
                    className="flex items-center gap-4 p-2 rounded-lg hover:bg-white/20 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 ${rankColor} rounded-full flex items-center justify-center font-bold text-white text-sm`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-base font-['Noto_Sans_Thai']">
                        {user.score} คะแนน
                      </div>
                      <div className="text-sm text-gray-600 font-['Noto_Sans_Thai'] truncate">
                        {user.firstname} {user.lastname}
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-teal-400 bg-teal-100 flex-shrink-0">
                      {user.profile_pic_url ? (
                        <Image
                          src={user.profile_pic_url}
                          alt={`${user.firstname} profile`}
                          width={32}
                          height={32}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full bg-teal-400 flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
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
              <div className="text-center py-8">
                <p className="text-gray-600 font-['Noto_Sans_Thai']">
                  ยังไม่มีข้อมูลผู้เล่น
                </p>
              </div>
            )}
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
