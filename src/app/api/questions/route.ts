import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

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

    if (questionId) {
      const id = parseInt(questionId, 10);
      if (isNaN(id) || id <= 0) {
        return NextResponse.json(
          { error: "Invalid question ID" },
          { status: 400 }
        );
      }

      const question = await prisma.question.findUnique({
        where: { question_id: id },
        include: {
          choices: { orderBy: { choice_id: "asc" } },
        },
      });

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

      return NextResponse.json(response);
    } else {
      const questions = await prisma.question.findMany({
        include: {
          choices: { orderBy: { choice_id: "asc" } },
        },
        orderBy: { question_id: "asc" },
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
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch questions" },
      { status: 500 }
    );
  }
}
