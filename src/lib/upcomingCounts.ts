import { FOCUS_CLIPS } from "@/data/focus";
import { quizQuestions } from "@/data/quiz";
import { LETTER_QUESTIONS } from "@/data/letters";
import { SUPERMARKET_ITEMS } from "@/data/supermarket";
import { ZOOM_CATEGORIES, ZOOM_ITEMS } from "@/data/zoom";

export function upcomingCounts(): Record<string, string[]> {
  const letters = Object.keys(LETTER_QUESTIONS);
  const letterTotal = letters.reduce(
    (sum, letter) => sum + LETTER_QUESTIONS[letter].length,
    0,
  );

  return {
    letters: [`${letterTotal} سؤال على ${letters.length} حرف`],
    focus: [`${FOCUS_CLIPS.length} مقطع`],
    zoom: Object.entries(ZOOM_CATEGORIES).map(
      ([key, category]) =>
        `${category.title}: ${ZOOM_ITEMS.filter((item) => item.category === key).length} صورة`,
    ),
    "quiz-dialects": [`${quizQuestions.dialects.length} سؤال`],
    "quiz-friends": [`${quizQuestions.friends.length} سؤال`],
    supermarket: [`${SUPERMARKET_ITEMS.length} منتج`],
  };
}
