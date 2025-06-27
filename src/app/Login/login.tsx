"use client";

import { useState } from "react";
import Image from "next/image";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Login() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    studentId: "",
    firstName: "",
    lastName: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file to server
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadedImageUrl(data.url);
        toast.success("Profile picture uploaded successfully!");
      } else {
        toast.error(data.error || "Failed to upload image");
        setSelectedImage(null);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
      setSelectedImage(null);
    } finally {
      setIsUploading(false);
    }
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

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          profileImageUrl: uploadedImageUrl,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Registration completed successfully! 🎉");
        // Reset form
        setFormData({
          email: "",
          studentId: "",
          firstName: "",
          lastName: "",
        });
        setSelectedImage(null);
        setUploadedImageUrl(null);

        // Reset file input
        const fileInput = document.querySelector(
          'input[type="file"]'
        ) as HTMLInputElement;
        if (fileInput) {
          fileInput.value = "";
        }
      } else {
        toast.error(data.error || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-8">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/picture/LoginBG.png"
          alt="Login Background"
          fill
          className="object-cover"
          priority
        />
        {/* Overlay for better readability */}
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Login Form */}
      <div className="relative z-10 bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-8 w-full max-w-md">
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div>
            <input
              type="email"
              name="email"
              placeholder="กรุณาใส่อีเมลของคุณ"
              value={formData.email}
              onChange={handleInputChange}
              maxLength={55}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors bg-white/90"
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Student ID Field */}
          <div>
            <input
              type="text"
              name="studentId"
              placeholder="รหัสนักศึกษา"
              value={formData.studentId}
              onChange={handleInputChange}
              maxLength={10}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors bg-white/90"
              required
              disabled={isSubmitting}
            />
          </div>

          {/* First Name Field */}
          <div>
            <input
              type="text"
              name="firstName"
              placeholder="First Name"
              value={formData.firstName}
              onChange={handleInputChange}
              maxLength={255}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors bg-white/90"
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Last Name Field */}
          <div>
            <input
              type="text"
              name="lastName"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={handleInputChange}
              maxLength={255}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors bg-white/90"
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Profile Picture Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture (Optional)
            </label>

            {selectedImage && (
              <div className="mb-4 flex justify-center">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-pink-300">
                  <Image
                    src={selectedImage}
                    alt="Profile preview"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100 bg-white/90"
              disabled={isSubmitting || isUploading}
            />
            {isUploading && (
              <p className="text-sm text-pink-600 mt-2">Uploading image...</p>
            )}
          </div>

          {/* Validation Messages */}
          <div className="text-xs text-red-500 space-y-1">
            <p>* Email must be valid and max 55 characters</p>
            <p>* Student ID must be max 10 characters</p>
            <p>* All fields are required except profile picture</p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-pink-400 hover:bg-pink-500 disabled:bg-pink-300 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors shadow-lg"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>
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
