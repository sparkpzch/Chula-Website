"use client";

import { useState } from "react";
import Image from "next/image";

export default function Login() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    studentId: "",
    username: "",
  });

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log("Form data:", formData);
    console.log("Profile image:", selectedImage);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-300 to-pink-400 flex items-center justify-center p-8">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-8">
          ใส่ข้อมูลสมาชิก
        </h1>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors"
              required
            />
          </div>

          {/* Student ID Field */}
          <div>
            <input
              type="text"
              name="studentId"
              placeholder="Enter your student ID"
              value={formData.studentId}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors"
              required
            />
          </div>

          {/* Username Field */}
          <div>
            <input
              type="text"
              name="username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors"
              required
            />
          </div>

          {/* Profile Picture Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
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
              className="w-full px-4 py-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:border-pink-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
              required
            />
          </div>

          {/* Validation Messages */}
          <div className="text-xs text-red-500 space-y-1">
            <p>* The email should be a valid format</p>
            <p>* The username should not contain more than 20 letters</p>
            <p>* Profile picture is required</p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-pink-400 hover:bg-pink-500 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
