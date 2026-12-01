export type QuizCategoryKey =
  "seerah" | "saudi" | "football" | "geography" | "dialects" | "friends";

export const quizCategoryMeta: Record<
  QuizCategoryKey,
  { title: string; hidden?: boolean }
> = {
  seerah: { title: "السيرة" },
  saudi: { title: "السعودية" },
  football: { title: "كرة القدم" },
  geography: { title: "جغرافيا" },
  dialects: { title: "لهجات", hidden: true },
  friends: { title: "فرندز", hidden: true },
};

export const allQuizCategoryList = Object.entries(quizCategoryMeta).map(
  ([key, value]) => ({
    key: key as QuizCategoryKey,
    ...value,
  }),
);

export const quizCategoryList = allQuizCategoryList.filter(
  (category) => !category.hidden,
);
