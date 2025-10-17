import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Configure route for dynamic generation (uses request.url and database)
export const dynamic = "force-dynamic";

// // Configure route for static export compatibility
// export const dynamic = "force-static";
// export const revalidate = false;

interface Choice {
  choice_id: number;
  choice_text: string;
  score: number;
}

interface QuestionData {
  question_id: number;
  title: string;
  choices: Choice[];
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const questionId = searchParams.get("id");

    console.log("Fetching question with ID:", questionId);

    if (questionId) {
      // Get specific question with choices
      const question = await prisma.question.findUnique({
        where: {
          question_id: parseInt(questionId),
        },
        include: {
          choices: {
            orderBy: {
              choice_id: "asc",
            },
          },
        },
      });

      console.log("Found question:", question);

      if (!question) {
        return NextResponse.json(
          { error: "Question not found" },
          { status: 404 }
        );
      }

      const response: QuestionData = {
        question_id: question.question_id,
        title: question.title,
        choices: question.choices.map((choice) => ({
          choice_id: choice.choice_id,
          choice_text: choice.choice_text,
          score: choice.score,
        })),
      };

      console.log("Sending response:", response);
      return NextResponse.json(response);
    } else {
      // Get all questions with their choices
      const questions = await prisma.question.findMany({
        include: {
          choices: {
            orderBy: {
              choice_id: "asc",
            },
          },
        },
        orderBy: {
          question_id: "asc",
        },
      });

      const response: QuestionData[] = questions.map((question) => ({
        question_id: question.question_id,
        title: question.title,
        choices: question.choices.map((choice) => ({
          choice_id: choice.choice_id,
          choice_text: choice.choice_text,
          score: choice.score,
        })),
      }));

      return NextResponse.json(response);
    }
  } catch (error) {
    console.error("Database error:", error);

    // More detailed error response
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    const errorDetails = {
      error: "Failed to fetch questions",
      details: errorMessage,
      timestamp: new Date().toISOString(),
    };

    console.error("Full error details:", errorDetails);

    return NextResponse.json(errorDetails, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
