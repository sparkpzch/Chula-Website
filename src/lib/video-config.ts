/**
 * Central video URL registry.
 *
 * When NEXT_PUBLIC_R2_URL is unset (local dev before the R2 bucket is wired up),
 * URLs fall back to the local /public/video copies. Once the env var is set
 * (locally or in Amplify), every consumer switches to Cloudflare R2 automatically.
 * The R2 bucket mirrors the public/video/Game1|Game2 layout, so no separate
 * path remapping is needed.
 */

const BASE = process.env.NEXT_PUBLIC_R2_URL;

const videoUrl = (path: string): string => (BASE ? `${BASE}/${path}` : `/video/${path}`);

export const VIDEOS = {
  game1: {
    introduction: videoUrl("Game1/introduction.mp4"),
    introductionGame: videoUrl("Game1/introduction-game.mp4"),
    clip7: videoUrl("Game1/7.mp4"),
    clip8: videoUrl("Game1/8.mp4"),
    clip10: videoUrl("Game1/10.mp4"),
    clip11: videoUrl("Game1/11.mp4"),
    clip12: videoUrl("Game1/12.mp4"),
    clip13: videoUrl("Game1/13.mp4"),
    clip14: videoUrl("Game1/14.mp4"),
    clip15: videoUrl("Game1/15.mp4"),
    clip16: videoUrl("Game1/16.mp4"),
    clip17: videoUrl("Game1/17.mp4"),
    clip18: videoUrl("Game1/18.mp4"),
    clip19: videoUrl("Game1/19.mp4"),
    clip20: videoUrl("Game1/20.mp4"),
    // NOTE: clipGame1_8 and clipGame1_9 point at files that do not exist in
    // public/video/Game1 (never delivered) — clipgame1_8.tsx, clipgame1_9.tsx,
    // and questionvideo.tsx's question-8 lookup will 404 until these are supplied.
    clipGame1_2: videoUrl("Game1/clipgame-1-2.mp4"),
    clipGame1_6: videoUrl("Game1/clipgame-1-6.mp4"),
    clipGame1_8: videoUrl("Game1/clipgame-1-8.mp4"),
    clipGame1_9: videoUrl("Game1/clipgame-1-9.mp4"),
    clipGame1_10: videoUrl("Game1/clipgame-1-10.mp4"),
    feedback1_1: videoUrl("Game1/feedback-1-1.mp4"),
    feedback1_2: videoUrl("Game1/feedback-1-2.mp4"),
    feedback1_3: videoUrl("Game1/feedback-1-3.mp4"),
    feedback1_4: videoUrl("Game1/feedback-1-4.mp4"),
    feedback1_5: videoUrl("Game1/feedback-1-5.mp4"),
    feedback1_6: videoUrl("Game1/feedback-1-6.mp4"),
    feedback1_7: videoUrl("Game1/feedback-1-7.mp4"),
    feedback1_8: videoUrl("Game1/feedback-1-8.mp4"),
    feedback1_9: videoUrl("Game1/feedback-1-9.mp4"),
    feedback1_10: videoUrl("Game1/feedback-1-10.mp4"),
  },
  game2: {
    introductionGame2: videoUrl("Game2/introduction-game-2.mp4"),
    question2_1: videoUrl("Game2/question-2-1.mp4"),
    answer1_1: videoUrl("Game2/answer-1-1.mp4"),
    answer1_2: videoUrl("Game2/answer-1-2.mp4"),
    answer1_3: videoUrl("Game2/answer-1-3.mp4"),
    teacher1: videoUrl("Game2/teacher-1.mp4"),
    teacher2: videoUrl("Game2/teacher-2.mp4"),
    teacher3: videoUrl("Game2/teacher-3.mp4"),
    teacher4: videoUrl("Game2/teacher-4.mp4"),
    teacher5: videoUrl("Game2/teacher-5.mp4"),
    teacher6: videoUrl("Game2/teacher-6.mp4"),
    teacher7: videoUrl("Game2/teacher-7.mp4"),
    teacher8: videoUrl("Game2/teacher-8.mp4"),
    fbGame2_1Answer2: videoUrl("Game2/fb-game-2-1-answer-2.mp4"),
    fbGame2_1Answer3: videoUrl("Game2/fb-game-2-1-answer-3.mp4"),
    fbGame2_2Answer3: videoUrl("Game2/fb-game-2-2-answer-3.mp4"),
    fbGame2_3Answer3: videoUrl("Game2/fb-game-2-3-answer-3.mp4"),
    fbGame2_4Answer1: videoUrl("Game2/fb-game-2-4-answer-1.mp4"),
    fbGame2_5Answer2: videoUrl("Game2/fb-game-2-5-answer-2.mp4"),
    fbGame2_6Answer1: videoUrl("Game2/fb-game-2-6-answer-1.mp4"),
    fbGame2_7Answer2: videoUrl("Game2/fb-game-2-7-answer-2.mp4"),
    fbGame2_8Answer2: videoUrl("Game2/fb-game-2-8-answer-2.mp4"),
  },
} as const;
