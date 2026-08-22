/**
 * Persist the user's running score to the database. Fire-and-forget: called
 * after every answered question (not just at game completion) so a score is
 * never lost to a closed tab or crashed browser mid-exam.
 */
export async function saveScoreToDatabase(
  email: string | undefined | null,
  score: number
): Promise<void> {
  if (!email) return;

  try {
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, score }),
    });
  } catch (error) {
    console.error("Error saving score to database:", error);
  }
}
