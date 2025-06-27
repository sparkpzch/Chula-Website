import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email, studentId, firstName, lastName, profileImageUrl } =
      await request.json();

    // Validation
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

    // Insert into database using Prisma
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

    // Handle Prisma unique constraint violations
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      const target =
        "meta" in error &&
        error.meta &&
        typeof error.meta === "object" &&
        "target" in error.meta
          ? error.meta.target
          : null;
      if (target && Array.isArray(target) && target.includes("email")) {
        return NextResponse.json(
          { error: "Email already exists" },
          { status: 400 }
        );
      }
      if (target && Array.isArray(target) && target.includes("student_id")) {
        return NextResponse.json(
          { error: "Student ID already exists" },
          { status: 400 }
        );
      }
      if (
        target &&
        Array.isArray(target) &&
        target.includes("profile_pic_url")
      ) {
        return NextResponse.json(
          { error: "Profile picture URL already exists" },
          { status: 400 }
        );
      }
    }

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
