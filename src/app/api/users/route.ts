import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email, studentId, firstName, lastName, profileImageUrl } =
      await request.json();

    // Validation - Do ALL validation before touching the database
    if (!email || !studentId || !firstName || !lastName) {
      return NextResponse.json(
        { error: "All required fields must be filled" },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    if (email.length > 55) {
      return NextResponse.json(
        { error: "Email must be 55 characters or less" },
        { status: 400 }
      );
    }

    if (studentId.length > 10) {
      return NextResponse.json(
        { error: "Student ID must be 10 characters or less" },
        { status: 400 }
      );
    }

    if (firstName.length > 255 || lastName.length > 255) {
      return NextResponse.json(
        { error: "Name fields must be 255 characters or less" },
        { status: 400 }
      );
    }

    // Check for existing email
    const existingEmail = await prisma.user.findUnique({
      where: { email: email },
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }

    // Check for existing student ID
    const existingStudentId = await prisma.user.findUnique({
      where: { student_id: studentId },
    });

    if (existingStudentId) {
      return NextResponse.json(
        { error: "Student ID already exists" },
        { status: 400 }
      );
    }

    // Check for existing profile picture URL if provided
    if (profileImageUrl) {
      const existingProfilePic = await prisma.user.findFirst({
        where: { profile_pic_url: profileImageUrl },
      });

      if (existingProfilePic) {
        return NextResponse.json(
          { error: "Profile picture URL already exists" },
          { status: 400 }
        );
      }
    }

    // Only create user if all validations pass and no duplicates exist
    const user = await prisma.user.create({
      data: {
        email,
        student_id: studentId,
        firstname: firstName,
        lastname: lastName,
        profile_pic_url: profileImageUrl || null,
        score: 0,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
        userId: user.user_id,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Database error:", error);

    // Handle any remaining Prisma errors (race conditions, etc.)
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Duplicate data detected. Please check your information." },
        { status: 400 }
      );
    }

    // For any other database errors, return a generic 500 error
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        user_id: true,
        email: true,
        student_id: true,
        firstname: true,
        lastname: true,
        profile_pic_url: true,
        score: true,
      },
      orderBy: {
        user_id: "desc",
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Add PATCH method to update user score
export async function PATCH(request: NextRequest) {
  try {
    const { email, score } = await request.json();

    if (!email || score === undefined) {
      return NextResponse.json(
        { error: "Email and score are required" },
        { status: 400 }
      );
    }

    // Find and update user score
    const updatedUser = await prisma.user.update({
      where: { email: email },
      data: { score: score },
      select: {
        user_id: true,
        email: true,
        firstname: true,
        lastname: true,
        score: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Score updated successfully",
      user: updatedUser,
    });
  } catch (error: unknown) {
    console.error("Error updating score:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to update score" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
