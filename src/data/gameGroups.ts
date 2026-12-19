export const ZOOM_GROUP: readonly string[] = ["car", "logo", "geo", "zoom"];

export const GUESS_GROUP: readonly string[] = [
  "scramble",
  "club",
  "country",
  "focus",
];

export type GameGroupKey = "quiz" | "zoom" | "guess" | "words" | "price";

export const GAME_GROUPS: { key: GameGroupKey; title: string; dot: string }[] =
  [
    { key: "quiz", title: "أسئلة", dot: "#ff5a5f" },
    { key: "zoom", title: "زوم", dot: "#2f9bff" },
    { key: "guess", title: "نعم أو لا", dot: "#ffc23d" },
    { key: "words", title: "كلمات", dot: "#3ddc84" },
    { key: "price", title: "أسعار", dot: "#b07cff" },
  ];

export function gameGroupOf(id: string, category?: string): GameGroupKey {
  if (category) return "quiz";

  if (ZOOM_GROUP.includes(id)) return "zoom";

  if (GUESS_GROUP.includes(id)) return "guess";

  if (id === "supermarket") return "price";

  return "words";
}
