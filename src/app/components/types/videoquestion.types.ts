// Types for the VideoQuestion component

export interface Choice {
  choice_id: number;
  choice_text: string;
  score: number;
}

export interface QuestionData {
  question_id: number;
  title: string;
  choices: Choice[];
}

export interface VideoData {
  id: number;
  title: string;
  thumbnail: string;
  videoUrl: string;
  duration: string;
  choice_id: number;
  score: number;
}

export interface VideoQuestionProps {
  /** The ID of the question to fetch from the database. Defaults to 1. */
  questionId?: number;

  /** Callback function called when a choice is selected. If provided, overrides default API submission. */
  onChoiceSelect?: (choice: Choice, questionId: number) => void;

  /** Callback function called when a video is clicked (not the choice button). */
  onVideoClick?: (video: VideoData, index: number) => void;

  /** Callback function called when a video ends. Used to advance to the next scene. */
  onComplete?: () => void;

  /** Additional CSS classes to apply to the root container. */
  className?: string;

  /** Whether to show scores next to choice numbers. Defaults to true. */
  showScores?: boolean;

  /** Custom thumbnail URLs for specific choice IDs. If not provided, random images are used. */
  customThumbnails?: { [choiceId: number]: string };
}

export interface SubmitChoiceRequest {
  user_id?: number;
  choice_id: number;
  question_id: number;
}

export interface SubmitChoiceResponse {
  success: boolean;
  choice_id: number;
  score: number;
  message: string;
}
