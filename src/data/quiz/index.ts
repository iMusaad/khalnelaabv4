import { seerahQuestions } from "./seerah";
import { saudiQuestions } from "./saudi";
import { footballQuestions } from "./football";
import { geographyQuestions } from "./geography";
import { dialectsQuestions } from "./dialects";
import { friendsQuestions } from "./friends";
import type { QuizCategoryKey } from "./meta";

export {
  quizCategoryMeta,
  quizCategoryList,
  allQuizCategoryList,
  type QuizCategoryKey,
} from "./meta";

export type QuizQuestion = {
  question: string;
  answer: string;
  image?: string;
  credit?: string;
  options?: string[];
};

export const quizQuestions: Record<QuizCategoryKey, QuizQuestion[]> = {
  seerah: seerahQuestions,
  saudi: saudiQuestions,
  football: footballQuestions,
  geography: geographyQuestions,
  dialects: dialectsQuestions,
  friends: friendsQuestions,
};
