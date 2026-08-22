import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { email, studentId, firstName, lastName, profileImageUrl } =
      await request.json();

    if (!email || !studentId || !firstName || !lastName) {
      return NextResponse.json(
        { error: "All required fields must be filled" },
        { status: 400 }
      );
    }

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

    // Sanitize text inputs
    const sanitize = (str: string) =>
      str.replace(/[<>"'&]/g, (c) =>
        ({ "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "&": "&amp;" }[
          c
        ] ?? c)
      );

    const sanitizedFirstName = sanitize(firstName.trim());
    const sanitizedLastName = sanitize(lastName.trim());
    const sanitizedEmail = email.trim().toLowerCase();
    const sanitizedStudentId = studentId.trim();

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

    const user = await prisma.user.create({
      data: {
        email: sanitizedEmail,
        student_id: sanitizedStudentId,
        firstname: sanitizedFirstName,
        lastname: sanitizedLastName,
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
  } catch (error) {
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

    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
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
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Game rules award at most 10 points for a correct first-try answer, so a
// single PATCH should never raise the stored score by more than that in one
// call. This stops a forged request (e.g. a direct fetch from devtools with
// an arbitrarily large `score`) from setting an implausible value in a
// single shot. We do NOT cap decreases: the client legitimately deducts
// points for wrong answers and resets score to 0 when a user replays the
// game ("play again"), and lowering one's own score has no cheating value.
// MAX_ABS_SCORE is a coarse sanity ceiling against repeated-call abuse.
const MAX_SCORE_INCREASE_PER_CALL = 10;
const MAX_ABS_SCORE = 1000;

export async function PATCH(request: NextRequest) {
  try {
    const { email, score } = await request.json();

    if (!email || score === undefined) {
      return NextResponse.json(
        { error: "Email and score are required" },
        { status: 400 }
      );
    }

    if (typeof score !== "number" || !Number.isFinite(score) || !Number.isInteger(score)) {
      return NextResponse.json(
        { error: "Score must be a valid integer" },
        { status: 400 }
      );
    }

    if (score < -MAX_ABS_SCORE || score > MAX_ABS_SCORE) {
      return NextResponse.json(
        { error: "Score is out of the allowed range" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: { email: email.trim().toLowerCase() },
      orderBy: { user_id: "desc" },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const delta = score - (user.score ?? 0);
    if (delta > MAX_SCORE_INCREASE_PER_CALL) {
      return NextResponse.json(
        { error: "Score increase exceeds what a single update may apply" },
        { status: 400 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { user_id: user.user_id },
      data: { score },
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
  } catch (error) {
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
  }
}
